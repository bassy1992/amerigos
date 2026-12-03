from decimal import Decimal

from django.db import migrations


PRODUCTS = [
    {
        "id": 1,
        "name": "Beautiful 6 qt. Touchscreen Air Fryer, Sage Green by Drew Barrymore",
        "price": "59.00",
        "old_price": "79.00",
        "category": "Home",
        "image": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=500&q=85",
        "badge": "Price drop",
        "rating": "4.7",
        "review_count": 2418,
        "description": "Bring a little ease to your kitchen routine with a 6-quart air fryer concept featuring touchscreen controls and a soft sage finish.",
    },
    {
        "id": 2,
        "name": "JBL Tune 510BT Wireless On-Ear Bluetooth Headphones, Black",
        "price": "29.95",
        "old_price": "49.95",
        "category": "Electronics",
        "image": "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=500&q=85",
        "badge": "Price drop",
        "rating": "4.6",
        "review_count": 8205,
        "description": "Make room for your favorite playlists with wireless on-ear listening and an understated black design.",
    },
    {
        "id": 3,
        "name": "LEGO Classic Medium Creative Brick Box Building Set, 484 Pieces",
        "price": "24.97",
        "old_price": "34.99",
        "category": "Toys",
        "image": "https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=500&q=85",
        "badge": "Best seller",
        "rating": "4.9",
        "review_count": 1763,
        "description": "A colorful starting point for open-ended creativity. Explore a 484-piece building set designed to inspire imaginative projects.",
    },
    {
        "id": 4,
        "name": "Women’s Relaxed Cotton Crewneck T-Shirt",
        "price": "8.00",
        "old_price": "12.00",
        "category": "Fashion",
        "image": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=500&q=85",
        "badge": "Price drop",
        "rating": "4.5",
        "review_count": 642,
        "description": "An easygoing cotton crewneck with a relaxed silhouette. A simple starting point for your everyday wardrobe.",
    },
    {
        "id": 5,
        "name": "Textured Ceramic Table Lamp, Warm White",
        "price": "16.88",
        "old_price": "24.88",
        "category": "Home",
        "image": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=500&q=85",
        "badge": "Price drop",
        "rating": "4.6",
        "review_count": 956,
        "description": "Add a warm finishing touch to your favorite corner with a textured ceramic lamp in a versatile white finish.",
    },
    {
        "id": 6,
        "name": "Portable Waterproof Bluetooth Speaker, Blue",
        "price": "19.88",
        "old_price": "29.88",
        "category": "Electronics",
        "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=500&q=85",
        "badge": "Special buy",
        "rating": "4.4",
        "review_count": 3102,
        "description": "Take your playlist along with a portable Bluetooth speaker concept in a vibrant blue finish.",
    },
]


def seed_catalog(apps, schema_editor):
    Product = apps.get_model("storefront", "Product")
    for data in PRODUCTS:
        Product.objects.update_or_create(
            id=data["id"],
            defaults={
                **data,
                "price": Decimal(data["price"]),
                "old_price": Decimal(data["old_price"]),
                "rating": Decimal(data["rating"]),
                "active": True,
            },
        )


class Migration(migrations.Migration):
    dependencies = [
        ("storefront", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed_catalog, migrations.RunPython.noop),
    ]
