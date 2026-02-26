const PASSWORD="pablo123";

function login(){
if(pass.value===PASSWORD){
dashboard.style.display="block";
analytics();
}
}

let products=
JSON.parse(localStorage.getItem("products"))||[];

function addProduct(){

let file=imageFile.files[0];

let reader=new FileReader();

reader.onload=function(){

products.push({
name:name.value,
price:price.value,
stock:stock.value,
image:reader.result
});

localStorage.setItem(
"products",
JSON.stringify(products)
);

analytics();
};

reader.readAsDataURL(file);
}

function analytics(){

let orders=
JSON.parse(localStorage.getItem("orders"))||[];

let revenue=0;

orders.forEach(o=>{
o.items.forEach(i=>{
revenue+=Number(i.price);
});
});

totalProducts.innerText=
products.length;

totalOrders.innerText=
orders.length;

revenueEl.innerText=
revenue;
}