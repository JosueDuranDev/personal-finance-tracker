from fastapi import APIRouter, Response, status

from app.repositories import categories
from app.routers.dependencies import Connection
from app.schemas import Category, CategoryCreate, CategoryUpdate

router = APIRouter(prefix="/api/categories", tags=["categories"])


@router.get("", response_model=list[Category])
def list_categories(conn: Connection):
    return categories.list_all(conn)


@router.post("", response_model=Category, status_code=status.HTTP_201_CREATED)
def create_category(data: CategoryCreate, conn: Connection):
    return categories.create(conn, data)


@router.put("/{category_id}", response_model=Category)
def update_category(category_id: int, data: CategoryUpdate, conn: Connection):
    return categories.update(conn, category_id, data)


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(category_id: int, conn: Connection):
    categories.delete(conn, category_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
