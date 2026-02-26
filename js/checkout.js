function pay(){

let amount=
localStorage.getItem("total");

let cart=
JSON.parse(localStorage.getItem("cart"));

let handler=PaystackPop.setup({

key:"YOUR_PAYSTACK_PUBLIC_KEY",

email:customerEmail.value,

amount:amount*100,

currency:"NGN",

callback:function(){

let order={
items:cart,
date:new Date()
};

localStorage.setItem(
"lastOrder",
JSON.stringify(order)
);

let orders=
JSON.parse(localStorage.getItem("orders"))||[];

orders.push(order);

localStorage.setItem(
"orders",
JSON.stringify(orders)
);

localStorage.removeItem("cart");

location.href="receipt.html";
}
});

handler.openIframe();
}