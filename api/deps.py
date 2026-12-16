"""
Módulo de dependências da API.

Contém funções para injeção de dependência, como obtenção do usuário atual e verificação de administrador.
"""

import jwt
from fastapi import Header, HTTPException, Depends
from sqlalchemy import text
from database.connection import get_engine
from core.security import decode_access_token

def get_current_user(authorization: str = Header(None)):
    """
    Dependência para validar o token de autenticação e obter o ID do usuário.

    Espera um cabeçalho Authorization no formato "Bearer <JWT>".

    Args:
        authorization (str, optional): Cabeçalho Authorization.

    Returns:
        int: ID do usuário autenticado (claim `sub` do JWT).

    Raises:
        HTTPException: Se o token for ausente, expirado ou inválido.
    """
    if not authorization:
        raise HTTPException(status_code=401, detail="Token ausente")
    token = authorization.replace("Bearer ", "").strip()
    try:
        payload = decode_access_token(token)
        user_id = int(payload["sub"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado")
    except (jwt.InvalidTokenError, KeyError, ValueError, TypeError):
        raise HTTPException(status_code=401, detail="Token inválido")

    # O token vale por horas: confere se o usuário ainda existe e está ativo.
    with get_engine().connect() as conn:
        row = conn.execute(
            text("SELECT is_active FROM eta.app_user WHERE id=:id"), {"id": user_id}
        ).fetchone()
    if not row or row._mapping["is_active"] is False:
        raise HTTPException(status_code=401, detail="Token inválido")
    return user_id

def get_current_admin(user_id: int = Depends(get_current_user)):
    """
    Dependência para garantir que o usuário atual tenha privilégios de administrador.

    Args:
        user_id (int): ID do usuário obtido via get_current_user.

    Returns:
        int: ID do administrador confirmado.

    Raises:
        HTTPException: Se o usuário não tiver permissão de administrador.
    """
    eng = get_engine()
    with eng.connect() as conn:
        row = conn.execute(text("SELECT role FROM eta.app_user WHERE id=:id"), {"id": user_id}).fetchone()
        if not row or row._mapping["role"] != 'admin':
            raise HTTPException(status_code=403, detail="Acesso restrito a administradores")
    return user_id
