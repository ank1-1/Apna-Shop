const params = new URLSearchParams(window.location.search);
const shopId = params.get("id");

console.log("Shop ID:",shopId);

// Apna existing Supabase URL aur Publishable Key yahan rakho
const supabaseUrl = "https://somnyukykgxnyffwwtod.supabase.co";
const supabaseKey = "sb_publishable_PB1onvTmg4zRqzS4uO4RBw_xTxTqzTQ";

const supabaseClient = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);


// LOAD SHOP AND PRODUCTS
async function loadShop() {

    if (!shopId) {
        console.log("Shop ID not found!");
        return;
    }

    const { data: shop, error } = await supabaseClient
        .from("shops")
        .select("*")
        .eq("id", shopId)
        .single();

    console.log("Shop Data:", shop);
    console.log("Shop Error:", error)

    if (error) {
        console.log(error);
        return;
    }

    console.log(shop);

    document.getElementById("shopName").textContent = shop.shop_name;
    document.getElementById("shopAddress").textContent = shop.address;
    document.getElementById("shopPhoto").src=shop.photo_url||"";

    // Check whether logged-in user owns this shop
    const { data: userData } = await supabaseClient.auth.getUser();
    const user = userData?.user;

    const isOwner = user && user.id === shop.owner_id;


    // LOAD PRODUCTS
    const { data: products, error: productError } = await supabaseClient
        .from("products")
        .select("*")
        .eq("shop_id", shopId);

    if (productError) {
        console.log(productError);
        return;
    }

    console.log(products);

    const productList = document.getElementById("products-list");
    productList.innerHTML = "";

    if (!products || products.length === 0) {
        productList.textContent = "No products available.";
        return;
    }

    products.forEach(function (product) {

        const card = document.createElement("div");
        card.className = "product-card";

        const img = document.createElement("img");
        img.src = product.photo_url || "";
        img.alt = product.product_name;
        img.width = 150;

        const name = document.createElement("h3");
        name.textContent = product.product_name;

        const price = document.createElement("p");
        price.textContent = `Price: ₹${product.price}`;

        card.appendChild(img);
        card.appendChild(name);
        card.appendChild(price);


        // Show menu only to shop owner
        if (isOwner) {

            const menu = document.createElement("div");
            menu.className = "product-menu";

            const menuBtn = document.createElement("button");
            menuBtn.className = "menu-btn";
            menuBtn.type = "button";
            menuBtn.textContent = "⋮";

            const menuOptions = document.createElement("div");
            menuOptions.className = "menu-options";

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.textContent = "Edit";

            editBtn.addEventListener("click", function () {
                editProduct(product);
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.textContent = "Delete";

            deleteBtn.addEventListener("click", function () {
                deleteProduct(product.id);
            });

            menuOptions.appendChild(editBtn);
            menuOptions.appendChild(deleteBtn);

            menu.appendChild(menuBtn);
            menu.appendChild(menuOptions);

            card.appendChild(menu);
        }

        productList.appendChild(card);
    });
}

loadShop();


// DELETE PRODUCT
async function deleteProduct(productId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) {
        return;
    }

    const { error } = await supabaseClient
        .from("products")
        .delete()
        .eq("id", productId)
        .eq("shop_id", shopId);

    if (error) {
        alert(error.message);
        return;
    }

    alert("Product deleted successfully!");

    location.reload();
}


// OPEN EDIT FORM
function editProduct(product) {

    document.getElementById("editProductModal").style.display = "block";

    document.getElementById("editProductId").value = product.id;

    document.getElementById("editProductName").value =
        product.product_name;

    document.getElementById("editProductPrice").value =
        product.price;

    document.getElementById("currentProductPhoto").src =
        product.photo_url || "";
}


// CANCEL EDIT
document.getElementById("cancelEditBtn").addEventListener("click", function () {

    document.getElementById("editProductModal").style.display = "none";

    document.getElementById("editProductForm").reset();
});


// UPDATE PRODUCT
document.getElementById("editProductForm").addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        const productId =
            document.getElementById("editProductId").value;

        const newName =
            document.getElementById("editProductName").value.trim();

        const newPrice =
            Number(document.getElementById("editProductPrice").value);

        const newPhoto =
            document.getElementById("editProductPhoto").files[0];

        const currentPhotoUrl =
            document.getElementById("currentProductPhoto").getAttribute("src") || "";


        // Check login
        const { data: userData, error: userError } =
            await supabaseClient.auth.getUser();

        const user = userData?.user;

        if (userError || !user) {
            alert("Please login first!");
            return;
        }

        if (!newName || !Number.isFinite(newPrice) || newPrice < 0) {
            alert("Please enter valid product details.");
            return;
        }


        // Keep old photo unless a new photo is selected
        let photoUrl = currentPhotoUrl;


        // Upload new photo if selected
        if (newPhoto) {

            const filePath =
                `${user.id}/${Date.now()}-${newPhoto.name}`;

            const { error: uploadError } = await supabaseClient
                .storage
                .from("product-photos")
                .upload(filePath, newPhoto);

            if (uploadError) {
                alert(uploadError.message);
                return;
            }

            const { data: publicUrlData } = supabaseClient
                .storage
                .from("product-photos")
                .getPublicUrl(filePath);

            photoUrl = publicUrlData.publicUrl;
        }


        // Update product in database
        const { error: updateError } = await supabaseClient
            .from("products")
            .update({
                product_name: newName,
                price: newPrice,
                photo_url: photoUrl
            })
            .eq("id", productId)
            .eq("shop_id", shopId);

        if (updateError) {
            alert(updateError.message);
            return;
        }

        alert("Product updated successfully!");

        location.reload();
    }
);