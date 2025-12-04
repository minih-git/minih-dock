from pydantic import BaseModel
from typing import List, Optional


class LinkBase(BaseModel):
    name: str
    url: str
    icon: Optional[str] = None


class LinkCreate(LinkBase):
    pass


class Link(LinkBase):
    id: int
    category_id: int

    class Config:
        orm_mode = True


class CategoryBase(BaseModel):
    name: str


class CategoryCreate(CategoryBase):
    pass


class Category(CategoryBase):
    id: int
    links: List[Link] = []

    class Config:
        orm_mode = True


class UserBase(BaseModel):
    username: str


class UserCreate(UserBase):
    password: str


class User(UserBase):
    id: int
    categories: List[Category] = []

    class Config:
        orm_mode = True


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None
