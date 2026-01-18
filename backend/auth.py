import os
import jwt
import requests
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv

load_dotenv()

# We need the PROJECT URL to construct the JWKS URL
SUPABASE_URL = os.environ.get("SUPABASE_URL")
if not SUPABASE_URL:
    raise ValueError("Missing SUPABASE_URL in environment variables")

JWKS_URL = f"{SUPABASE_URL}/auth/v1/.well-known/jwks.json"

security = HTTPBearer()

# Simple cache for the public key
_public_keys = {}

def get_public_key(kid: str):
    if kid in _public_keys:
        return _public_keys[kid]
    
    try:
        print(f"DEBUG: Fetching JWKS from {JWKS_URL}")
        response = requests.get(JWKS_URL)
        response.raise_for_status()
        jwks = response.json()
        
        for key in jwks.get("keys", []):
            _public_keys[key["kid"]] = jwt.algorithms.RSAAlgorithm.from_jwk(key) if key['kty'] == 'RSA' else jwt.algorithms.ECAlgorithm.from_jwk(key)
            
        if kid not in _public_keys:
             raise Exception(f"Key ID {kid} not found in JWKS")
             
        return _public_keys[kid]
    except Exception as e:
        print(f"DEBUG: Failed to fetch JWKS: {e}")
        return None

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    
    try:
        # 1. Get Header to find the Key ID (kid) and Algorithm (alg)
        header = jwt.get_unverified_header(token)
        alg = header.get("alg")
        kid = header.get("kid")
        
        print(f"DEBUG: Validating Token. Alg: {alg}, Kid: {kid}")
        
        decoded_key = None
        
        if alg == "HS256":
            # Use Secret
            decoded_key = os.environ.get("SUPABASE_JWT_SECRET")
            if not decoded_key:
                raise ValueError("HS256 Algorithm used but SUPABASE_JWT_SECRET is missing")
        elif alg in ["RS256", "ES256"]:
            # Use Public Key from JWKS
            if not kid:
                 raise HTTPException(status_code=401, detail="Missing 'kid' in token header")
            decoded_key = get_public_key(kid)
            if not decoded_key:
                raise HTTPException(status_code=401, detail="Could not retrieve public key for signature")
        else:
             raise HTTPException(status_code=401, detail=f"Unsupported algorithm: {alg}")

        # 2. Verify Token
        payload = jwt.decode(
            token, 
            key=decoded_key, 
            algorithms=[alg],
            audience="authenticated",
            options={"verify_exp": True}
        )
        
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="User ID not found in token")
            
        return user_id

    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except jwt.InvalidAudienceError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid audience",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except Exception as e:
        print(f"DEBUG: Auth Error: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
