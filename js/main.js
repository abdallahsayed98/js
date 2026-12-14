//!
var productNameInput = document.getElementById("productName");
var productPriceInput = document.getElementById("productPrice");
var productCategoryInput = document.getElementById("productCategory");
var productDescInput = document.getElementById("productDesc");
var productImageInput = document.getElementById("productImage");
var searchInput = document.getElementById("searchInput");

var dataElm = document.getElementById("data");

var addBtnElm = document.getElementById("addBtn");
var updateBtnElm = document.getElementById("updateBtn");

var toastElm = document.getElementById("toast");
var toastBodyElm = document.getElementById("toastBody");
var bootstrapToast = new bootstrap.Toast(toastElm, { delay: 1000 });


var productList = []; //!  [] [] []

if (localStorage.getItem("productList") != null) {
  productList = JSON.parse(localStorage.getItem("productList"));
}

//! ---------- Safe image handling ----------
var PLACEHOLDER_IMAGE = "https://placehold.co/500x500?text=No+Image";

function saveProducts() {
  localStorage.setItem("productList", JSON.stringify(productList));
}

displayProductList(); //! reload

var currentUpdateIndex;

// one pattern for each input
var patterns = {
  name: /^[A-Z][a-zA-Z0-9 ]{2,14}$/,
  price: /^(([1-9]\d{1,3}|[1-7]\d{4})(\.\d+)?|80000)$/, // 10 to 80000
  category: /^(Mobile|Screen|Tablet|Laptop)$/i,
  desc: /^[\s\S]{5,}$/, // 5 characters or more
};

// check one input, show or hide its message
function validate(inputId, alertId, pattern) {
  var input = document.getElementById(inputId);
  var alertElm = document.getElementById(alertId);
  var isValid = pattern.test(input.value);

  input.classList.toggle("is-valid", isValid);
  input.classList.toggle("is-invalid", !isValid);
  alertElm.classList.toggle("d-none", isValid);

  return isValid;
}

// check all inputs
function validateForm() {
  var name = validate("productName", "nameAlert", patterns.name);
  var price = validate("productPrice", "priceAlert", patterns.price);
  var category = validate("productCategory", "categoryAlert", patterns.category);
  var desc = validate("productDesc", "descriptionAlert", patterns.desc);

  return name && price && category && desc;
}

//! button  onclick="addProduct()">Add Product</button>
function addProduct() {
  if (!validateForm()) {
    showToast("Form validation failed! Check invalid fields.", "bg-danger");
    return;
  }

  var imagePath = "";
  var file = productImageInput.files[0];
  if (file) {
    if (file.type.indexOf("image/") != 0) {
      showToast("Please choose an image file.", "bg-danger");
      return;
    }
    imagePath = "images/" + file.name;
  }

  var product = {
    name: productNameInput.value,
    price: productPriceInput.value,
    category: productCategoryInput.value,
    desc: productDescInput.value,
    image: imagePath,
  };

  productList.push(product);
  saveProducts();
  clearForm();
  displayProductList();

  showToast("Product Added Successfully", "bg-success");
}

function clearForm() {
  productNameInput.value = "";
  productPriceInput.value = "";
  productCategoryInput.value = "";
  productDescInput.value = "";
  productImageInput.value = "";
  [productNameInput, productPriceInput, productCategoryInput, productDescInput].forEach(function (el) {
    el.classList.remove("is-valid", "is-invalid");
  });
}

function displayProductList() {
  if (productList.length == 0) {
    dataElm.innerHTML = `<h2 class="text-center text-danger">No Products</h2>`;
    return;
  }

  var cartona = '<div class="row g-3">';
  for (var i = 0; i < productList.length; i++) {
    cartona += ` 
        
        <div class="col-md-3 ">
                <div class="inner shadow position-relative">
                    <div class="d-flex position-absolute end-0 top-0 m-2">
                        <button  onclick="setUpFormToUpdateProduct( ${i} )" class="btn p-0">
                            <span class="fa-stack">
                                <i class="fa-solid fa-circle text-white fa-stack-2x"></i>
                                <i class="fa-solid text-primary fa-pen fa-stack-1x fa-inverse"></i>
                            </span>
                        </button>
                        <button class="btn p-0" onclick="deleteProduct( ${i} )">
                            <span class="fa-stack">
                                <i class="fa-solid fa-circle text-white fa-stack-2x"></i>
                                <i class="fa-solid text-danger fa-trash fa-stack-1x fa-inverse"></i>
                            </span>
                        </button>
                    </div>

                    <img src="${productList[i].image || PLACEHOLDER_IMAGE}"
                        class="w-100" style="aspect-ratio:1/1;object-fit:cover" loading="lazy"
                        onerror="this.onerror=null; this.src=PLACEHOLDER_IMAGE" alt="">
                    <div class="p-2">
                        <h2>${productList[i].name}</h2>
                    <div class="d-flex justify-content-between mb-3">
                        <span>${productList[i].price}</span>
                        <span>${productList[i].category}</span>
                    </div>
                    <p>${productList[i].desc}</p>
                    </div>
                </div>
            </div>
        `;
  }
  dataElm.innerHTML = cartona + `</div>`;
}

function showToast(message, bgClass = "bg-primary") {
  toastElm.className = `toast align-items-center position-fixed top-0 end-0 m-3 ${bgClass}`
  toastBodyElm.innerHTML = message;
  bootstrapToast.show();
}

function deleteProduct(productIndex) {
  // confirm

  productList.splice(productIndex, 1);
  displayProductList();
  saveProducts();
}

var currentUpdateIndex = -1;
function setUpFormToUpdateProduct(productIndex) {
  currentUpdateIndex = productIndex;

  toggleActionButtons("update"); //!!
  var product = productList[productIndex]; //! {name , price , category , desc}
  productNameInput.value = product.name;
  productPriceInput.value = product.price;
  productCategoryInput.value = product.category;
  productDescInput.value = product.desc;

  // bom
  scrollTo({ top: 0 });
}

function updateProduct() {
  if (!validateForm()) {
    showToast("Form validation failed! Check invalid fields.", "bg-danger");
    return;
  }

  var imagePath = "";
  var file = productImageInput.files[0];
  if (file) {
    if (file.type.indexOf("image/") != 0) {
      showToast("Please choose an image file.", "bg-danger");
      return;
    }
    imagePath = "images/" + file.name;
  }

  var product = productList[currentUpdateIndex];
  product.name = productNameInput.value;
  product.price = productPriceInput.value;
  product.category = productCategoryInput.value;
  product.desc = productDescInput.value;
  if (imagePath) product.image = imagePath; // keep the old image if none selected

  saveProducts();
  displayProductList();
  toggleActionButtons();
  clearForm();
  showToast("DONE");
}

var formMode = "add";
function toggleActionButtons(force) {
  if (updateBtnElm.classList.contains("d-none") || force == "update") {
    // ! update mode
    addBtnElm.classList.add("d-none");
    updateBtnElm.classList.remove("d-none");
    formMode = "update";
    return;
  }

  addBtnElm.classList.remove("d-none");
  updateBtnElm.classList.add("d-none");
  formMode = "add";
}
