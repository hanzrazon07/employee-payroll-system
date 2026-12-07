const read = (k) => JSON.parse(localStorage.getItem(k) || "[]");
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const money = (n) => "₱" + (Number(n) || 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const val = (f, n) => f.elements[n]?.value || "";
const employeeName = (e) => [e.first, e.middle, e.last, e.suffix].filter(Boolean).join(" ");

document.addEventListener("DOMContentLoaded", () => {
  const login = document.getElementById("loginForm");
  if (login) {
    login.addEventListener("submit", (e) => {
      e.preventDefault();
      const u = document.getElementById("username")?.value.trim() || "";
      const p = document.getElementById("password")?.value || "";
      const saved = JSON.parse(localStorage.getItem("account") || "null");

      const isDemoAdmin = u === "admin" && p === "admin123";
      const isSavedUser = saved && u === (saved.username || "").trim() && p === (saved.password || "");

      if (isDemoAdmin || isSavedUser) {
        location.href = "dashboard.html";
      } else {
        alert("Invalid username or password.");
      }
    });
  }

  const forgot = document.getElementById("forgot");
  if (forgot) {
    forgot.addEventListener("click", (e) => {
      e.preventDefault();
      alert("Demo login credentials: admin / admin123");
    });
  }

  const ef = document.getElementById("employeeForm");
  if (ef) {
    let currentPhotoData = "";
    const photoInput = document.getElementById("empPhotoInput");
    const photoPreview = document.getElementById("empPhotoPreview");
    const photoText = document.getElementById("photoPlaceholderText");
    const picturePathInput = document.getElementById("picturePathInput");

    const resetPhotoPreview = () => {
      currentPhotoData = "";
      if (photoInput) photoInput.value = "";
      if (photoPreview) {
        photoPreview.src = "";
        photoPreview.style.display = "none";
      }
      if (photoText) photoText.style.display = "";
    };

    if (photoInput) {
      photoInput.addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          currentPhotoData = ev.target.result;
          if (photoPreview) {
            photoPreview.src = currentPhotoData;
            photoPreview.style.display = "block";
          }
          if (photoText) photoText.style.display = "none";
          if (picturePathInput) picturePathInput.value = file.name;
        };
        reader.readAsDataURL(file);
      });
    }

    ef.addEventListener("reset", () => setTimeout(resetPhotoPreview, 0));

    ef.addEventListener("submit", (e) => {
      e.preventDefault();
      const a = Object.fromEntries(new FormData(ef));
      const list = read("employees");
      if (list.some((x) => x.number === a.number)) {
        alert("Employee number already exists.");
        return;
      }
      a.photo = currentPhotoData || (a.picture ? encodeURI(a.picture) : "");
      list.push(a);
      write("employees", list);
      alert("Employee information saved successfully!");
      ef.reset();
      resetPhotoPreview();
    });
  }

  const empTable = document.querySelector("#employeesTable tbody");
  if (empTable) {
    const rows = read("employees");
    empTable.innerHTML = rows.map((e) => {
      const imgSrc = e.photo || (e.picture ? encodeURI(e.picture) : "");
      const avatar = imgSrc
        ? `<img src="${imgSrc}" alt="${employeeName(e)}" style="width:44px;height:44px;object-fit:cover;border-radius:50%;display:block;margin:0 auto;">`
        : `<span style="display:inline-block;width:44px;height:44px;line-height:44px;border-radius:50%;background:#e5e7eb;color:#555;font-size:11px;text-align:center;">N/A</span>`;
      return `<tr><td>${avatar}</td><td>${e.number}</td><td>${employeeName(e)}</td><td>${e.dob || ""}</td><td>${e.dependents || ""}</td><td>${e.civil || ""}</td><td>${e.department || ""}</td><td>${e.designation || ""}</td><td>${e.status || ""}</td></tr>`;
    }).join("") || '<tr><td colspan="9">No employee records found.</td></tr>';

    const searchBtn = document.getElementById("searchEmployees");
    if (searchBtn) {
      searchBtn.onclick = () => {
        const q = (document.getElementById("employeeSearch")?.value || "").toLowerCase();
        [...empTable.rows].forEach((r) => {
          r.hidden = !r.innerText.toLowerCase().includes(q);
        });
      };
    }
  }

  const pf = document.getElementById("payrollForm");
  if (pf) {
    const payPhoto = document.getElementById("payPhoto");
    const payAvatarPlaceholder = document.getElementById("payAvatarPlaceholder");

    const setPayrollPhoto = (emp) => {
      const imgSrc = emp ? (emp.photo || (emp.picture ? encodeURI(emp.picture) : "")) : "";
      if (payPhoto) {
        if (imgSrc) {
          payPhoto.src = imgSrc;
          payPhoto.style.display = "block";
          if (payAvatarPlaceholder) payAvatarPlaceholder.style.display = "none";
        } else {
          payPhoto.src = "";
          payPhoto.style.display = "none";
          if (payAvatarPlaceholder) payAvatarPlaceholder.style.display = "";
        }
      }
    };

    pf.addEventListener("reset", () => setTimeout(() => setPayrollPhoto(null), 0));

    const searchEmpBtn = document.getElementById("searchEmployee");
    if (searchEmpBtn) {
      searchEmpBtn.onclick = () => {
        const payNumberEl = document.getElementById("payNumber");
        const e = read("employees").find((x) => x.number === (payNumberEl?.value || ""));
        if (!e) {
          setPayrollPhoto(null);
          alert("Employee not found.");
          return;
        }
        document.getElementById("payDepartment").value = e.department || "";
        document.getElementById("pFirst").value = e.first || "";
        document.getElementById("pMiddle").value = e.middle || "";
        document.getElementById("pLast").value = e.last || "";
        document.getElementById("pCivil").value = e.civil || "";
        document.getElementById("pDependent").value = e.dependents || "";
        document.getElementById("pStatus").value = e.status || "";
        document.getElementById("pDesignation").value = e.designation || "";
        setPayrollPhoto(e);
      };
    }

    const num = (n) => Number(pf.elements[n]?.value || 0);
    const calculate = () => {
      const basic = num("rate") * num("hours");
      const hon = num("honRate") * num("honHours");
      const other = num("otherRate") * num("otherHours");
      const gross = basic + hon + other;
      const names = ["sss", "philhealth", "pagibig", "tax", "sssloan", "pagibigloan", "savings", "savingloan", "salaryloan", "otherloan"];
      const ded = names.reduce((s, n) => s + num(n), 0);
      document.getElementById("basicIncome").value = basic.toFixed(2);
      document.getElementById("honIncome").value = hon.toFixed(2);
      document.getElementById("otherIncome").value = other.toFixed(2);
      document.getElementById("grossIncome").value = gross.toFixed(2);
      document.getElementById("totalDeductions").value = ded.toFixed(2);
      document.getElementById("netIncome").value = (gross - ded).toFixed(2);
      return { basic, hon, other, gross, ded, net: gross - ded };
    };

    const calcBtn = document.getElementById("calculatePayroll");
    const netBtn = document.getElementById("netButton");
    if (calcBtn) calcBtn.onclick = calculate;
    if (netBtn) netBtn.onclick = calculate;

    pf.addEventListener("submit", (e) => {
      e.preventDefault();
      const x = calculate();
      const payNumVal = document.getElementById("payNumber")?.value || "";
      const emp = read("employees").find((z) => z.number === payNumVal);
      const record = {
        number: payNumVal,
        name: emp ? employeeName(emp) : [document.getElementById("pFirst")?.value, document.getElementById("pLast")?.value].filter(Boolean).join(" "),
        ...x,
        paydate: val(pf, "paydate")
      };
      const a = read("payroll");
      a.push(record);
      write("payroll", a);
      alert("Payroll record saved.");
    });
  }

  const pl = document.querySelector("#payrollTable tbody");
  if (pl) {
    const a = read("payroll");
    pl.innerHTML = a.map((x) => `<tr><td>${x.number}</td><td>${x.name}</td><td>${money(x.basic)}</td><td>${money(x.hon)}</td><td>${money(x.other)}</td><td>${money(x.gross)}</td><td>${money(x.ded)}</td><td>${money(x.net)}</td><td>${x.paydate || ""}</td></tr>`).join("") || '<tr><td colspan="9">No payroll records found.</td></tr>';
    const searchPayBtn = document.getElementById("searchPayroll");
    if (searchPayBtn) {
      searchPayBtn.onclick = () => {
        const q = (document.getElementById("payrollSearch")?.value || "").toLowerCase();
        [...pl.rows].forEach((r) => {
          r.hidden = !r.innerText.toLowerCase().includes(q);
        });
      };
    }
  }

  const af = document.getElementById("accountForm");
  if (af) {
    af.addEventListener("submit", (e) => {
      e.preventDefault();
      if (val(af, "password") !== val(af, "confirm")) {
        alert("Passwords do not match.");
        return;
      }
      localStorage.setItem("account", JSON.stringify(Object.fromEntries(new FormData(af))));
      alert("User account updated.");
    });
  }

  const delAccBtn = document.getElementById("deleteAccount");
  if (delAccBtn) {
    delAccBtn.onclick = () => {
      if (confirm("Delete saved account information?")) {
        localStorage.removeItem("account");
        alert("Account information deleted.");
      }
    };
  }

  // POS Product Catalog mapped to your image folders:
  // Format: [Product Name, Category, Price, Image Path]
  const catalog = [
    // Candies (Complete) - C1.jpg to C20.jpg
    ["Candy 1", "Candies", 50, "Candies (Complete)/C1.jpg"],
    ["Candy 2", "Candies", 55, "Candies (Complete)/C2.jpg"],
    ["Candy 3", "Candies", 60, "Candies (Complete)/C3.jpg"],
    ["Candy 4", "Candies", 45, "Candies (Complete)/C4.jpg"],
    ["Candy 5", "Candies", 70, "Candies (Complete)/C5.jpg"],
    ["Candy 6", "Candies", 65, "Candies (Complete)/C6.jpg"],
    ["Candy 7", "Candies", 80, "Candies (Complete)/C7.jpg"],
    ["Candy 8", "Candies", 75, "Candies (Complete)/C8.jpg"],
    ["Candy 9", "Candies", 50, "Candies (Complete)/C9.jpg"],
    ["Candy 10", "Candies", 60, "Candies (Complete)/C10.jpg"],
    ["Candy 11", "Candies", 55, "Candies (Complete)/C11.jpg"],
    ["Candy 12", "Candies", 90, "Candies (Complete)/C12.jpg"],
    ["Candy 13", "Candies", 65, "Candies (Complete)/C13.jpg"],
    ["Candy 14", "Candies", 85, "Candies (Complete)/C14.jpg"],
    ["Candy 15", "Candies", 70, "Candies (Complete)/C15.jpg"],
    ["Candy 16", "Candies", 95, "Candies (Complete)/C16.jpg"],
    ["Candy 17", "Candies", 60, "Candies (Complete)/C17.jpg"],
    ["Candy 18", "Candies", 75, "Candies (Complete)/C18.jpg"],
    ["Candy 19", "Candies", 80, "Candies (Complete)/C19.jpg"],
    ["Candy 20", "Candies", 100, "Candies (Complete)/C20.jpg"],

    // Kitchen(Complete) - 1.jpg to 20.jpg
    ["Kitchen Item 1", "Kitchen", 200, "Kitchen(Complete)/1.jpg"],
    ["Kitchen Item 2", "Kitchen", 1200, "Kitchen(Complete)/2.jpg"],
    ["Kitchen Item 3", "Kitchen", 300, "Kitchen(Complete)/3.jpg"],
    ["Kitchen Item 4", "Kitchen", 250, "Kitchen(Complete)/4.jpg"],
    ["Kitchen Item 5", "Kitchen", 1000, "Kitchen(Complete)/5.jpg"],
    ["Kitchen Item 6", "Kitchen", 1200, "Kitchen(Complete)/6.jpg"],
    ["Kitchen Item 7", "Kitchen", 450, "Kitchen(Complete)/7.jpg"],
    ["Kitchen Item 8", "Kitchen", 350, "Kitchen(Complete)/8.jpg"],
    ["Kitchen Item 9", "Kitchen", 850, "Kitchen(Complete)/9.jpg"],
    ["Kitchen Item 10", "Kitchen", 600, "Kitchen(Complete)/10.jpg"],
    ["Kitchen Item 11", "Kitchen", 500, "Kitchen(Complete)/11.jpg"],
    ["Kitchen Item 12", "Kitchen", 180, "Kitchen(Complete)/12.jpg"],
    ["Kitchen Item 13", "Kitchen", 220, "Kitchen(Complete)/13.jpg"],
    ["Kitchen Item 14", "Kitchen", 950, "Kitchen(Complete)/14.jpg"],
    ["Kitchen Item 15", "Kitchen", 750, "Kitchen(Complete)/15.jpg"],
    ["Kitchen Item 16", "Kitchen", 400, "Kitchen(Complete)/16.jpg"],
    ["Kitchen Item 17", "Kitchen", 1100, "Kitchen(Complete)/17.jpg"],
    ["Kitchen Item 18", "Kitchen", 320, "Kitchen(Complete)/18.jpg"],
    ["Kitchen Item 19", "Kitchen", 150, "Kitchen(Complete)/19.jpg"],
    ["Kitchen Item 20", "Kitchen", 680, "Kitchen(Complete)/20.jpg"],

    // Lights(Complete) - 1.jpg to 20.jpg
    ["Light 1", "Lights", 8200, "Lights(Complete)/1.jpg"],
    ["Light 2", "Lights", 4200, "Lights(Complete)/2.jpg"],
    ["Light 3", "Lights", 9300, "Lights(Complete)/3.jpg"],
    ["Light 4", "Lights", 12200, "Lights(Complete)/4.jpg"],
    ["Light 5", "Lights", 22000, "Lights(Complete)/5.jpg"],
    ["Light 6", "Lights", 13200, "Lights(Complete)/6.jpg"],
    ["Light 7", "Lights", 5400, "Lights(Complete)/7.jpg"],
    ["Light 8", "Lights", 3100, "Lights(Complete)/8.jpg"],
    ["Light 9", "Lights", 15800, "Lights(Complete)/9.jpg"],
    ["Light 10", "Lights", 6700, "Lights(Complete)/10.jpg"],
    ["Light 11", "Lights", 7900, "Lights(Complete)/11.jpg"],
    ["Light 12", "Lights", 2800, "Lights(Complete)/12.jpg"],
    ["Light 13", "Lights", 6200, "Lights(Complete)/13.jpg"],
    ["Light 14", "Lights", 4900, "Lights(Complete)/14.jpg"],
    ["Light 15", "Lights", 1900, "Lights(Complete)/15.jpg"],
    ["Light 16", "Lights", 11500, "Lights(Complete)/16.jpg"],
    ["Light 17", "Lights", 5300, "Lights(Complete)/17.jpg"],
    ["Light 18", "Lights", 7100, "Lights(Complete)/18.jpg"],
    ["Light 19", "Lights", 8800, "Lights(Complete)/19.jpg"],
    ["Light 20", "Lights", 6500, "Lights(Complete)/20.jpg"],

    // Local Bags (Complete) - 1.jpg to 20.jpg
    ["Local Bag 1", "Local Bags", 1200, "Local Bags (Complete)/1.jpg"],
    ["Local Bag 2", "Local Bags", 300, "Local Bags (Complete)/2.jpg"],
    ["Local Bag 3", "Local Bags", 350, "Local Bags (Complete)/3.jpg"],
    ["Local Bag 4", "Local Bags", 1200, "Local Bags (Complete)/4.jpg"],
    ["Local Bag 5", "Local Bags", 250, "Local Bags (Complete)/5.jpg"],
    ["Local Bag 6", "Local Bags", 500, "Local Bags (Complete)/6.jpg"],
    ["Local Bag 7", "Local Bags", 450, "Local Bags (Complete)/7.jpg"],
    ["Local Bag 8", "Local Bags", 950, "Local Bags (Complete)/8.jpg"],
    ["Local Bag 9", "Local Bags", 650, "Local Bags (Complete)/9.jpg"],
    ["Local Bag 10", "Local Bags", 700, "Local Bags (Complete)/10.jpg"],
    ["Local Bag 11", "Local Bags", 800, "Local Bags (Complete)/11.jpg"],
    ["Local Bag 12", "Local Bags", 400, "Local Bags (Complete)/12.jpg"],
    ["Local Bag 13", "Local Bags", 750, "Local Bags (Complete)/13.jpg"],
    ["Local Bag 14", "Local Bags", 550, "Local Bags (Complete)/14.jpg"],
    ["Local Bag 15", "Local Bags", 1100, "Local Bags (Complete)/15.jpg"],
    ["Local Bag 16", "Local Bags", 980, "Local Bags (Complete)/16.jpg"],
    ["Local Bag 17", "Local Bags", 1350, "Local Bags (Complete)/17.jpg"],
    ["Local Bag 18", "Local Bags", 850, "Local Bags (Complete)/18.jpg"],
    ["Local Bag 19", "Local Bags", 420, "Local Bags (Complete)/19.jpg"],
    ["Local Bag 20", "Local Bags", 600, "Local Bags (Complete)/20.jpg"],

    // Shoes (Complete) - 1.jpg to 20.jpg
    ["Shoe 1", "Shoes", 2450, "Shoes (Complete)/1.jpg"],
    ["Shoe 2", "Shoes", 3200, "Shoes (Complete)/2.jpg"],
    ["Shoe 3", "Shoes", 2850, "Shoes (Complete)/3.jpg"],
    ["Shoe 4", "Shoes", 2990, "Shoes (Complete)/4.jpg"],
    ["Shoe 5", "Shoes", 1890, "Shoes (Complete)/5.jpg"],
    ["Shoe 6", "Shoes", 2150, "Shoes (Complete)/6.jpg"],
    ["Shoe 7", "Shoes", 3600, "Shoes (Complete)/7.jpg"],
    ["Shoe 8", "Shoes", 2750, "Shoes (Complete)/9.jpg"],
    ["Shoe 9", "Shoes", 2600, "Shoes (Complete)/10.jpg"],
    ["Shoe 10", "Shoes", 2350, "Shoes (Complete)/11.jpg"],
    ["Shoe 11", "Shoes", 3100, "Shoes (Complete)/12.jpg"],
    ["Shoe 12", "Shoes", 2950, "Shoes (Complete)/13.jpg"],
    ["Shoe 13", "Shoes", 3400, "Shoes (Complete)/14.jpg"],
    ["Shoe 14", "Shoes", 2290, "Shoes (Complete)/15.jpg"],
    ["Shoe 15", "Shoes", 2790, "Shoes (Complete)/16.jpg"],
    ["Shoe 16", "Shoes", 3850, "Shoes (Complete)/17.jpg"],
    ["Shoe 17", "Shoes", 2550, "Shoes (Complete)/18.jpg"],
    ["Shoe 18", "Shoes", 2690, "Shoes (Complete)/19.jpg"],
    ["Shoe 19", "Shoes", 3150, "Shoes (Complete)/20.jpg"]
  ];

  let chosen = null;
  const products = document.getElementById("products");
  const renderArt = (valStr) => /\.(jpe?g|png|webp|gif)$/i.test(valStr)
    ? `<img src="${encodeURI(valStr)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;">`
    : valStr;

  if (products) {
    const categoryEl = document.getElementById("category");
    const draw = () => {
      const cat = categoryEl ? categoryEl.value : "All Products";
      products.innerHTML = catalog
        .filter((p) => cat === "All Products" || p[1] === cat)
        .map((p) => `<div class="product" data-name="${p[0]}"><div class="product-art" style="overflow:hidden;">${renderArt(p[3])}</div><b>${p[0]}</b><span>${money(p[2])}</span></div>`)
        .join("");

      products.querySelectorAll(".product").forEach((el) => {
        el.onclick = () => {
          products.querySelectorAll(".product").forEach((x) => x.classList.remove("selected"));
          el.classList.add("selected");
          chosen = catalog.find((p) => p[0] === el.dataset.name);
          document.getElementById("itemName").value = chosen[0];
          document.getElementById("price").value = chosen[2];
          updateTotals();
        };
      });
    };

    draw();
    if (categoryEl) categoryEl.onchange = draw;

    const storeSearchBtn = document.getElementById("storeSearch");
    if (storeSearchBtn) {
      storeSearchBtn.onclick = () => {
        const q = prompt("Enter product name:");
        if (q) {
          if (categoryEl) categoryEl.value = "All Products";
          draw();
          const el = [...products.children].find((x) => x.dataset.name.toLowerCase().includes(q.toLowerCase()));
          if (el) el.click();
          else alert("Product not found.");
        }
      };
    }

    const discount = () => Number(document.querySelector('input[name="discount"]:checked')?.value || 0);

    function updateTotals() {
      if (!chosen) return;
      const qtyEl = document.getElementById("quantity");
      const cashEl = document.getElementById("cashGiven");
      const qty = Math.max(1, Number(qtyEl?.value || 1));
      const subtotal = chosen[2] * qty;
      const disc = subtotal * discount();
      document.getElementById("discountAmount").value = disc.toFixed(2);
      document.getElementById("discountedAmount").value = (subtotal - disc).toFixed(2);
      document.getElementById("totalQuantity").value = qty;
      document.getElementById("totalDiscount").value = disc.toFixed(2);
      document.getElementById("totalAmount").value = (subtotal - disc).toFixed(2);
      document.getElementById("change").value = (Number(cashEl?.value || 0) - (subtotal - disc)).toFixed(2);
    }

    document.getElementById("quantity").oninput = updateTotals;
    document.getElementById("cashGiven").oninput = updateTotals;
    document.querySelectorAll('input[name="discount"]').forEach((x) => {
      x.onchange = updateTotals;
    });

    const calcChangeBtn = document.getElementById("calculateChange");
    if (calcChangeBtn) {
      calcChangeBtn.onclick = () => {
        updateTotals();
        if (Number(document.getElementById("cashGiven").value) < Number(document.getElementById("totalAmount").value)) {
          alert("Cash given is not enough.");
        }
      };
    }

    const newSaleBtn = document.getElementById("newSale");
    if (newSaleBtn) {
      newSaleBtn.onclick = () => {
        chosen = null;
        document.querySelectorAll(".product").forEach((x) => x.classList.remove("selected"));
        ["itemName", "price", "discountAmount", "discountedAmount", "totalQuantity", "totalDiscount", "totalAmount", "cashGiven", "change"].forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.value = "";
        });
        document.getElementById("quantity").value = 1;
      };
    }

    const saveSaleBtn = document.getElementById("saveSale");
    if (saveSaleBtn) {
      saveSaleBtn.onclick = () => {
        if (!chosen) {
          alert("Please select a product.");
          return;
        }
        const a = read("sales");
        const d = discount();
        const qty = Number(document.getElementById("quantity").value || 1);
        const sub = chosen[2] * qty;
        const total = sub * (1 - d);
        const cash = Number(document.getElementById("cashGiven").value || 0);
        a.push({
          name: chosen[0],
          qty,
          price: chosen[2],
          discount: sub * d,
          total,
          option: d === 0.2 ? "Senior Citizen" : d === 0.1 ? "With Disc. Card" : d === 0.15 ? "Employee Disc." : "No Discount",
          cash,
          change: cash - total,
          id: a.length + 1
        });
        write("sales", a);
        alert("Sale saved.");
        if (newSaleBtn) newSaleBtn.click();
      };
    }

    const updateSaleBtn = document.getElementById("updateSale");
    if (updateSaleBtn) {
      updateSaleBtn.onclick = () => alert("Select a product and save it as a new transaction to record an updated sale.");
    }

    const calcKeys = document.getElementById("calcKeys");
    if (calcKeys) {
      const keys = ["/", "*", "-", "+", "6", "7", "8", "9", "2", "3", "4", "5", "0", ".", "1"];
      calcKeys.innerHTML = keys.map((k) => `<button type="button">${k}</button>`).join("");
      calcKeys.querySelectorAll("button").forEach((b) => {
        b.onclick = () => {
          document.getElementById("cashGiven").value += b.textContent;
          updateTotals();
        };
      });
    }

    const enterCalcBtn = document.getElementById("enterCalc");
    if (enterCalcBtn) enterCalcBtn.onclick = calcChangeBtn?.onclick;
  }

  const st = document.querySelector("#salesTable tbody");
  if (st) {
    const a = read("sales");
    st.innerHTML = a.map((x) => `<tr><td>${x.name}</td><td>${x.qty}</td><td>${money(x.price)}</td><td>${money(x.discount)}</td><td>${money(x.total)}</td><td>${x.option}</td><td>${money(x.cash)}</td><td>${money(x.change)}</td><td>${x.id}</td></tr>`).join("") || '<tr><td colspan="9">No sales records found.</td></tr>';
    const searchSalesBtn = document.getElementById("searchSales");
    if (searchSalesBtn) {
      searchSalesBtn.onclick = () => {
        const q = (document.getElementById("salesSearch")?.value || "").toLowerCase();
        [...st.rows].forEach((r) => {
          r.hidden = !r.innerText.toLowerCase().includes(q);
        });
      };
    }
  }

  const ec = document.getElementById("employeeCount");
  if (ec) {
    ec.textContent = read("employees").length;
    document.getElementById("payrollCount").textContent = read("payroll").length;
    document.getElementById("salesCount").textContent = read("sales").length;
  }
});