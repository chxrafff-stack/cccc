document.addEventListener("DOMContentLoaded", () => {
const cstate = document.getElementById("cstate");
const ccity  = document.getElementById("ccity");

/* تحميل الولايات */
cstate.innerHTML = `<option value="">اختر الولاية</option>`;
Object.keys(algeriaStates).forEach(state => {
  cstate.innerHTML += `<option value="${state}">${state}</option>`;
});

/* عند تغيير الولاية */
cstate.addEventListener("change", () => {
  const state = cstate.value;
  ccity.innerHTML = `<option value="">اختر البلدية</option>`;
  dPrice.innerText = 0;

  if (!state) return;

  algeriaStates[state].cities.forEach(city => {
    ccity.innerHTML += `<option value="${city}">${city}</option>`;
  });

  dPrice.innerText = algeriaStates[state].price;
  tPrice.innerText =
    Number(pPrice.innerText) + algeriaStates[state].price;
});

  /* ================== الإعدادات ================== */
  const ADMIN_PASS = "black@2025";
  let editProductId = null;
  let selectedProduct = null;

  let products = JSON.parse(localStorage.getItem("products")) || [
    {
      id: 1,
      name: "منتج تجريبي",
      cat: "عام",
      price: 2500,
      img: "https://via.placeholder.com/300",
      sizes: ["S", "M", "L"]
    }
  ];

  /* ================== العناصر ================== */
  const shop = document.getElementById("shop");
  const order = document.getElementById("order");
  const admin = document.getElementById("admin");
  const doneOrders = document.getElementById("doneOrders");

  const productsEl = document.getElementById("products");
  const catsEl = document.getElementById("categories");
  const ptable = document.getElementById("ptable");
  const ordersEl = document.getElementById("orders");
  const doneList = document.getElementById("doneList");

  const loginBox = document.getElementById("loginBox");
  const passInput = document.getElementById("pass");

  /* عناصر الطلب */
  const pPrice = document.getElementById("pPrice");
  const dPrice = document.getElementById("dPrice");
  const tPrice = document.getElementById("tPrice");
  const csize  = document.getElementById("csize");
  const cname  = document.getElementById("cname");
  const cphone = document.getElementById("cphone");
  /* عناصر إضافة المنتج (المشكلة كانت هنا) */
const pname  = document.getElementById("pname");
const pcat   = document.getElementById("pcat");
const pprice = document.getElementById("pprice");
const pimg   = document.getElementById("pimg");


  /* ================== اختصار الدخول ================== */
  document.addEventListener("keydown", e => {
    if (e.ctrlKey && e.shiftKey && e.code === "KeyL") {
      loginBox.style.display = "flex";
      passInput.focus();
    }
  });

  /* ================== تسجيل الدخول ================== */
  window.login = () => {
    if (passInput.value === ADMIN_PASS) {
      loginBox.style.display = "none";
      shop.classList.add("hidden");
      admin.classList.remove("hidden");
      renderAdmin();
      loadOrdersFromDB();
    } else {
      alert("كلمة السر خاطئة");
    }
  };

  /* ================== التنقل ================== */
  window.backToShop = () => {
    admin.classList.add("hidden");
    order.classList.add("hidden");
    doneOrders.classList.add("hidden");
    shop.classList.remove("hidden");
  };

  window.backToAdmin = () => {
    doneOrders.classList.add("hidden");
    admin.classList.remove("hidden");
  };

  /* ================== التصنيفات ================== */
  function renderCategories() {
    catsEl.innerHTML = `<button onclick="filterCat('all')">الكل</button>`;
    [...new Set(products.map(p => p.cat))].forEach(c => {
      catsEl.innerHTML += `<button onclick="filterCat('${c}')">${c}</button>`;
    });
  }

  window.filterCat = c => {
    c === "all"
      ? renderProducts(products)
      : renderProducts(products.filter(p => p.cat === c));
  };

  /* ================== المنتجات ================== */
  function renderProducts(list) {
    productsEl.innerHTML = "";
    list.forEach(p => {
      productsEl.innerHTML += `
        <div class="card">
          <img src="${p.img}">
          <h4>${p.name}</h4>
          <p>${p.price} دج</p>
          <button onclick="selectProduct(${p.id})">شراء الآن</button>
        </div>
      `;
    });
  }

  window.selectProduct = id => {
    selectedProduct = products.find(p => p.id === id);
    if (!selectedProduct) return;

    pPrice.innerText = selectedProduct.price;
    dPrice.innerText = 0;
    tPrice.innerText = selectedProduct.price;

    csize.innerHTML = `<option value="">اختر المقاس</option>`;
    if (Array.isArray(selectedProduct.sizes)) {
      selectedProduct.sizes.forEach(s => {
        csize.innerHTML += `<option value="${s}">${s}</option>`;
      });
    }

    shop.classList.add("hidden");
    order.classList.remove("hidden");
  };


window.confirmOrder = function () {

  const orderData = {
    name: cname.value,
    phone: cphone.value,
    state: cstate.value,
    city: ccity.value,
    product: selectedProduct.name,
    size: csize.value,
    total: tPrice.innerText,
    date: new Date().toISOString(),
    done: false
  };

  push(ref(db, "orders"), orderData)
    .then(() => {
      alert("تم إرسال الطلب بنجاح ✅");
      backToShop();
    })
    .catch(err => {
      alert("خطأ في إرسال الطلب");
      console.error(err);
    });
}


  /* ================== إضافة / تعديل منتج ================== */
  window.addProduct = () => {
    if (!pname.value || !pcat.value || !pprice.value) {
      alert("يرجى ملء جميع الحقول");
      return;
    }

    const sizes = [...document.querySelectorAll(".sizes input:checked")]
      .map(s => s.value);

    if (editProductId) {
      const p = products.find(p => p.id === editProductId);
      p.name = pname.value;
      p.cat = pcat.value;
      p.price = pprice.value;
      p.sizes = sizes;

      if (pimg.files[0]) {
        const r = new FileReader();
        r.onload = () => { p.img = r.result; finishEdit(); };
        r.readAsDataURL(pimg.files[0]);
      } else finishEdit();

    } else {
      const r = new FileReader();
      r.onload = () => {
        products.push({
          id: Date.now(),
          name: pname.value,
          cat: pcat.value,
          price: pprice.value,
          img: r.result,
          sizes: sizes
        });
        finishEdit();
      };
      r.readAsDataURL(pimg.files[0]);
    }
  };

  function finishEdit() {
    editProductId = null;
    pname.value = pcat.value = pprice.value = "";
    pimg.value = "";
    document.querySelectorAll(".sizes input").forEach(i => i.checked = false);

    localStorage.setItem("products", JSON.stringify(products));
    renderAdmin();
    renderCategories();
    renderProducts(products);
  }

  window.editProduct = id => {
    const p = products.find(p => p.id === id);
    pname.value = p.name;
    pcat.value = p.cat;
    pprice.value = p.price;

    document.querySelectorAll(".sizes input").forEach(ch => {
      ch.checked = p.sizes?.includes(ch.value);
    });

    editProductId = id;
  };

  window.deleteProduct = id => {
    if (!confirm("حذف المنتج؟")) return;
    products = products.filter(p => p.id !== id);
    localStorage.setItem("products", JSON.stringify(products));
    renderAdmin();
    renderProducts(products);
  };


  window.showDoneOrders = () => {
    admin.classList.add("hidden");
    doneOrders.classList.remove("hidden");
    doneList.innerHTML = "";
    orders.filter(o => o.done).forEach(o => {
      doneList.innerHTML += `
        <li>${o.date} | ${o.product} | ${o.size} | 📞 ${o.phone}</li>
      `;
    });
  };

  /* ================== لوحة الإدارة ================== */
  function renderAdmin() {
    ptable.innerHTML = "";
    products.forEach(p => {
      ptable.innerHTML += `
        <tr>
          <td><img src="${p.img}" width="40"></td>
          <td>${p.name}</td>
          <td>${p.price}</td>
          <td>
            <button onclick="editProduct(${p.id})">✏️</button>
            <button onclick="deleteProduct(${p.id})">🗑</button>
          </td>
        </tr>
      `;
    });

  ordersEl.innerHTML = "";

ordersEl.innerHTML = "";

orders.forEach((o, i) => {
  if (!o.done) {
    const product = products.find(p => p.name === o.product);

  ordersEl.innerHTML += `
<tr>
  <td><img src="${product?.img || ''}" class="order-img"></td>
  <td>${o.product}</td>
  <td>${o.size}</td>
  <td>${o.name}</td>
  <td>${o.phone}</td>
  <td>${o.state || "-"}</td>
  <td>${o.city || "-"}</td>
  <td>${o.total} دج</td>
  <td>${o.date}</td>
  <td class="order-actions">
    <button onclick="finishOrder(${i})" class="success">✔</button>
    <button onclick="deleteOrder(${i})" class="danger">🗑</button>
  </td>
</tr>
`;

  }
});

  }

  /* ================== تشغيل ================== */
  renderCategories();
  renderProducts(products);

});
/* ================== دخول صاحب المحل بالضغط المطول (هاتف) ================== */

const logo = document.getElementById("shopLogo");
let pressTimer = null;

if (logo) {

  // عند اللمس
  logo.addEventListener("touchstart", () => {
    pressTimer = setTimeout(() => {
      loginBox.style.display = "flex";
      passInput.focus();
      navigator.vibrate?.(100); // اهتزاز خفيف (إن توفر)
    }, 2000); // 2 ثواني
  });

  // إلغاء عند رفع الإصبع
  logo.addEventListener("touchend", () => {
    clearTimeout(pressTimer);
  });

  logo.addEventListener("touchmove", () => {
    clearTimeout(pressTimer);
  });

  // دعم الماوس (كمبيوتر)
  logo.addEventListener("mousedown", () => {
    pressTimer = setTimeout(() => {
      loginBox.style.display = "flex";
      passInput.focus();
    }, 2000);
  });

  logo.addEventListener("mouseup", () => {
    clearTimeout(pressTimer);
  });

  logo.addEventListener("mouseleave", () => {
    clearTimeout(pressTimer);
  });
}

const orders = [];

function loadOrdersFromDB() {

  const ordersRef = ref(db, "orders");

  onValue(ordersRef, snapshot => {

    orders.length = 0;

    const data = snapshot.val();
    if (!data) {
      renderAdmin();
      return;
    }

    for (let id in data) {
      orders.push({
        id,
        ...data[id]
      });
    }

    renderAdmin();
  });
}

function finishOrder(index) {
  const order = orders[index];
  update(ref(db, "orders/" + order.id), {
    done: true
  });
}

function deleteOrder(index) {
  const order = orders[index];
  if (!confirm("هل تريد حذف الطلب؟")) return;
  remove(ref(db, "orders/" + order.id));
}
