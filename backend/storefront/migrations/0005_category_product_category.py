import django.db.models.deletion
from django.db import migrations, models
from django.utils.text import slugify


def create_categories(apps, schema_editor):
    Category = apps.get_model("storefront", "Category")
    Product = apps.get_model("storefront", "Product")
    for name in Product.objects.exclude(category="").values_list("category", flat=True).distinct():
        Category.objects.get_or_create(
            name=name,
            defaults={"slug": slugify(name) or "category"},
        )
    for product in Product.objects.all():
        category = Category.objects.filter(name=product.category).first()
        if category:
            product.category_new = category
            product.save(update_fields=["category_new"])


class Migration(migrations.Migration):
    dependencies = [
        ("storefront", "0004_product_image_upload_alter_product_image"),
    ]

    operations = [
        migrations.CreateModel(
            name="Category",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=80, unique=True)),
                ("slug", models.SlugField(max_length=80, unique=True)),
                ("image", models.URLField(blank=True, max_length=500)),
                ("active", models.BooleanField(default=True)),
                ("position", models.PositiveIntegerField(default=0)),
            ],
            options={"ordering": ["position", "name"]},
        ),
        migrations.AddField(
            model_name="product",
            name="category_new",
            field=models.ForeignKey(
                null=True,
                on_delete=django.db.models.deletion.PROTECT,
                related_name="products",
                to="storefront.category",
            ),
        ),
        migrations.RunPython(create_categories, migrations.RunPython.noop),
        migrations.RemoveField(
            model_name="product",
            name="category",
        ),
        migrations.RenameField(
            model_name="product",
            old_name="category_new",
            new_name="category",
        ),
        migrations.AlterField(
            model_name="product",
            name="category",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.PROTECT,
                related_name="products",
                to="storefront.category",
            ),
        ),
    ]
