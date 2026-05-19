import json
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, String, Float, Text
from sqlalchemy.orm import declarative_base, sessionmaker

# Database Setup
SQLALCHEMY_DATABASE_URL = "sqlite:///./food_app.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Models
class Restaurant(Base):
    __tablename__ = "restaurants"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    tags = Column(String)  # JSON encoded list of tags
    image = Column(String)
    rating = Column(String)
    deliveryTime = Column(String)

class MenuItem(Base):
    __tablename__ = "menu_items"
    id = Column(Integer, primary_key=True, index=True)
    restaurant_id = Column(Integer, index=True)
    name = Column(String, index=True)
    description = Column(String)
    price = Column(Float)
    image = Column(String)

class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True, index=True)
    restaurant_id = Column(Integer, index=True)
    items = Column(Text)  # JSON encoded cart array
    status = Column(String, default="Pending") # Pending, Accepted, Rejected
    total = Column(Float)
    customer_info = Column(Text) # JSON encoded customer info

Base.metadata.create_all(bind=engine)

# Pydantic Schemas
class OrderItemSchema(BaseModel):
    id: int
    name: str
    price: float
    quantity: int

class OrderCreateSchema(BaseModel):
    restaurant_id: int
    items: List[OrderItemSchema]
    total: float
    customer_info: dict

class OrderStatusUpdateSchema(BaseModel):
    status: str

# FastAPI App Setup
app = FastAPI()

# Allow CORS so frontend on port 8000 can reach backend on port 8001
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Endpoints
@app.get("/api/restaurants")
def read_restaurants():
    db = SessionLocal()
    restaurants = db.query(Restaurant).all()
    db.close()
    
    # Format tags from JSON string back to list
    result = []
    for r in restaurants:
        result.append({
            "id": r.id,
            "name": r.name,
            "tags": json.loads(r.tags) if r.tags else [],
            "image": r.image,
            "rating": r.rating,
            "deliveryTime": r.deliveryTime
        })
    return result

@app.get("/api/menu/{restaurant_id}")
def read_menu(restaurant_id: int):
    db = SessionLocal()
    items = db.query(MenuItem).filter(MenuItem.restaurant_id == restaurant_id).all()
    db.close()
    return items

@app.post("/api/orders")
def create_order(order: OrderCreateSchema):
    db = SessionLocal()
    new_order = Order(
        restaurant_id=order.restaurant_id,
        items=json.dumps([item.dict() for item in order.items]),
        status="Pending",
        total=order.total,
        customer_info=json.dumps(order.customer_info)
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    db.close()
    return {"message": "Order created successfully", "order_id": new_order.id}

@app.get("/api/orders/{order_id}")
def read_order(order_id: int):
    db = SessionLocal()
    order = db.query(Order).filter(Order.id == order_id).first()
    db.close()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    return {
        "id": order.id,
        "restaurant_id": order.restaurant_id,
        "items": json.loads(order.items) if order.items else [],
        "status": order.status,
        "total": order.total,
        "customer_info": json.loads(order.customer_info) if order.customer_info else {}
    }

@app.get("/api/restaurant/{restaurant_id}/orders")
def read_restaurant_orders(restaurant_id: int):
    db = SessionLocal()
    orders = db.query(Order).filter(Order.restaurant_id == restaurant_id).all()
    db.close()
    
    result = []
    for o in orders:
        result.append({
            "id": o.id,
            "restaurant_id": o.restaurant_id,
            "items": json.loads(o.items) if o.items else [],
            "status": o.status,
            "total": o.total,
            "customer_info": json.loads(o.customer_info) if o.customer_info else {}
        })
    return result

@app.put("/api/orders/{order_id}/status")
def update_order_status(order_id: int, status_update: OrderStatusUpdateSchema):
    db = SessionLocal()
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        db.close()
        raise HTTPException(status_code=404, detail="Order not found")
    
    order.status = status_update.status
    db.commit()
    db.close()
    return {"message": f"Order status updated to {status_update.status}"}

# Mock Seed Function
@app.post("/api/seed")
def seed_database():
    db = SessionLocal()
    
    # Check if already seeded
    if db.query(Restaurant).first():
        db.close()
        return {"message": "Database already seeded"}
    
    # Mock Restaurants
    mock_restaurants = [
        {"id": 1, "name": "Spicy Thai Express", "tags": json.dumps(["Thai", "Asian", "Spicy"]), "image": "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800&q=80", "rating": "4.8", "deliveryTime": "20-35"},
        {"id": 2, "name": "The Burger Joint", "tags": json.dumps(["American", "Burgers", "Fast Food"]), "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80", "rating": "4.5", "deliveryTime": "15-25"}
    ]
    
    for r in mock_restaurants:
        db.add(Restaurant(**r))
        
    # Mock Menu Items
    mock_menu = [
        {"restaurant_id": 1, "name": "Pad Thai", "description": "Classic stir-fried rice noodles with egg, peanuts, and bean sprouts.", "price": 12.99, "image": "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=500&q=80"},
        {"restaurant_id": 1, "name": "Tom Yum Soup", "description": "Hot and sour Thai soup with shrimp and mushrooms.", "price": 9.99, "image": "https://images.unsplash.com/photo-1548946526-f69e2424cf45?w=500&q=80"},
        {"restaurant_id": 2, "name": "Classic Cheeseburger", "description": "Beef patty with cheddar, lettuce, tomato, and house sauce.", "price": 10.99, "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80"}
    ]
    
    for m in mock_menu:
        db.add(MenuItem(**m))
        
    db.commit()
    db.close()
    return {"message": "Database seeded successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
