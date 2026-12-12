
// =================================
// 1. PAGE NAVIGATION
// =================================

const navItems = document.querySelectorAll(".nav-item");
const pages = document.querySelectorAll(".page");

const breadcrumbTitle = document.querySelector(
    ".breadcrumb strong"
);

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");


// ชื่อหน้าเว็บ
const pageNames = {
    dashboard: "หน้าหลัก",
    reference: "คลังข้อมูลอ้างอิง",
    collections: "คลังส่วนตัว"
};


// เปลี่ยนหน้า
function changePage(pageId) {

    // ซ่อนทุกหน้า
    pages.forEach(page => {
        page.classList.remove("active");
    });

    // แสดงหน้าที่เลือก
    const selectedPage = document.getElementById(pageId);

    if (!selectedPage) return;

    selectedPage.classList.add("active");


    // เปลี่ยนสถานะเมนู
    navItems.forEach(item => {

        item.classList.remove("active");

        if (item.dataset.page === pageId) {
            item.classList.add("active");
        }

    });


    // เปลี่ยนชื่อบน Breadcrumb
    breadcrumbTitle.textContent = pageNames[pageId];


    // ปิด Sidebar บนมือถือ
    if (window.innerWidth <= 768) {
        sidebar.classList.remove("open");
    }

}


// เพิ่ม Event ให้เมนู
navItems.forEach(item => {

    item.addEventListener("click", () => {

        const pageId = item.dataset.page;

        changePage(pageId);

    });

});


// =================================
// 2. MOBILE SIDEBAR
// =================================

menuToggle.addEventListener("click", () => {

    sidebar.classList.toggle("open");

});


// =================================
// 3. CLOSE SIDEBAR WHEN CLICK OUTSIDE
// =================================

document.addEventListener("click", (event) => {

    if (window.innerWidth > 768) return;

    const clickedInsideSidebar = sidebar.contains(event.target);
    const clickedMenuButton = menuToggle.contains(event.target);

    if (!clickedInsideSidebar && !clickedMenuButton) {
        sidebar.classList.remove("open");
    }

});

// =================================
// CATEGORY DETAIL
// =================================


function openCategory(card) {

    const title = card.dataset.title;
    const description = card.dataset.description;

    currentCategoryTitle = title;

    document.getElementById("categoryTitle").textContent = title;
    document.getElementById("categoryDescription").textContent = description;

    changePage("category-detail");

    renderSavedEntries();
}

// =================================
// RENDER SAVED ENTRIES
// =================================

function renderSavedEntries() {

    const entryGrid = document.querySelector(".entry-grid");

    // ลบการ์ดที่ระบบสร้างไว้ก่อน
    entryGrid.querySelectorAll(".generated-entry-card")
        .forEach(card => card.remove());

    const allEntries = getSavedEntries();
    const entries = allEntries[currentCategoryTitle] || [];

    entries.forEach(entry => {

        const card = document.createElement("div");

        card.className = "entry-card generated-entry-card";

        card.dataset.title = entry.title;
        card.dataset.entryId = String(entry.id);
        card.dataset.subtitle = entry.subtitle;
        card.dataset.description = entry.description;

        card.innerHTML = `
            <div class="entry-icon">✧</div>

            <div class="entry-info">
                <h4></h4>
                <p></p>
            </div>

            <span class="entry-arrow">›</span>
        `;

        card.querySelector("h4").textContent = entry.title;
        card.querySelector("p").textContent = entry.subtitle;

        card.addEventListener("click", () => openEntry(card));

        entryGrid.appendChild(card);
    });
    // ใช้เงื่อนไขค้นหาและเรียงลำดับกับการ์ดทั้งหมด
    applyEntryControls();
}

// =================================
// SAVE NEW ENTRY
// =================================

document.getElementById("saveEntryButton").addEventListener("click", () => {

    const title = document.getElementById("newEntryTitle").value.trim();
    const subtitle = document.getElementById("newEntrySubtitle").value.trim();
    const description = document.getElementById("newEntryDescription").value.trim();

    if (!title) {
        alert("กรุณากรอกชื่อรายการ");
        return;
    }

    if (!currentCategoryTitle) {
        alert("ไม่พบหมวดหมู่ที่กำลังเปิดอยู่");
        return;
    }

    const allEntries = getSavedEntries();

    if (!allEntries[currentCategoryTitle]) {
        allEntries[currentCategoryTitle] = [];
    }

    // กรณีแก้ไขรายการเดิม
    if (editingEntryId !== null) {

        const entry = allEntries[currentCategoryTitle].find(item =>
            String(item.id) === String(editingEntryId)
        );

        if (!entry) {
            alert("ไม่พบรายการที่ต้องการแก้ไข");
            return;
        }

        entry.title = title;
        entry.subtitle = subtitle;
        entry.description = description;

    } else {

        // กรณีเพิ่มรายการใหม่
        allEntries[currentCategoryTitle].push({
            id: Date.now(),
            title: title,
            subtitle: subtitle,
            description: description
        });

    }

    saveEntries(allEntries);

    const savedId = editingEntryId;

    // ล้างช่องกรอกข้อมูล
    document.getElementById("newEntryTitle").value = "";
    document.getElementById("newEntrySubtitle").value = "";
    document.getElementById("newEntryDescription").value = "";

    closeAddEntryModal();

    renderSavedEntries();

    // เปิดรายละเอียดรายการที่เพิ่งแก้ไขอีกครั้ง
    if (savedId !== null) {
        const updatedCard = document.querySelector(
            `.generated-entry-card[data-entry-id="${savedId}"]`
        );

        if (updatedCard) {
            openEntry(updatedCard);
        }
    }

    alert(savedId !== null
        ? "แก้ไขรายการเรียบร้อยแล้ว"
        : "บันทึกรายการเรียบร้อยแล้ว"
    );

});




// ปุ่มย้อนกลับไปหน้า Reference
document.getElementById("backToReference").addEventListener("click", () => {

    changePage("reference");

});

// =================================
// INLINE ENTRY DETAIL
// =================================

function openEntry(card) {

    const title = card.dataset.title;
    const subtitle = card.dataset.subtitle;
    const description = card.dataset.description || "";

    const entryId = card.dataset.entryId || "";

    document.getElementById("inlineEntryTitle").textContent = title;

    const detailPanel = document.querySelector(".inline-detail-panel");
    
    detailPanel.innerHTML = `
        <div class="entry-detail-body">

            <div class="entry-detail-heading">
                <span>✧</span>
                <h3></h3>
            </div>

            <p class="entry-detail-description"></p>

            <div class="entry-detail-section">
                <h4>ข้อมูลหลัก</h4>
                <div class="detail-empty-content"></div>
            </div>

            <div class="entry-detail-section">
                <h4>รายละเอียดเพิ่มเติม</h4>
                <div class="detail-empty-content"></div>
            </div>
            <button class="pin-entry-button" id="pinCurrentEntry">
                ☆ ปักหมุด
            </button>
            <div class="entry-management-buttons">
                <button class="edit-entry-button" id="editCurrentEntry">
                    ✎ แก้ไขรายการ
                </button>

                <button class="delete-entry-button" id="deleteCurrentEntry">
                    ลบรายการ
                </button>
            </div>

        </div>
    `;

    detailPanel.querySelector("h3").textContent = title;
    detailPanel.querySelector(".entry-detail-description").textContent = subtitle;

    // ปุ่มปักหมุดรายการ
    const pinButton = document.getElementById("pinCurrentEntry");

    if (pinButton && entryId) {

        const numericEntryId = Number(entryId);

        function updatePinButton() {
            const pinned = isEntryPinned(numericEntryId);

            pinButton.textContent = pinned
                ? "★ ยกเลิกปักหมุด"
                : "☆ ปักหมุด";
        }

        updatePinButton();

        pinButton.onclick = function () {

            let pinnedEntries = getPinnedEntries();

            if (pinnedEntries.includes(numericEntryId)) {
                pinnedEntries = pinnedEntries.filter(
                    id => id !== numericEntryId
                );
            } else {
                pinnedEntries.push(numericEntryId);
            }

            savePinnedEntries(pinnedEntries);
            updatePinButton();
        };
    }

    const contentAreas = detailPanel.querySelectorAll(".detail-empty-content");

    contentAreas[0].textContent = subtitle || "ไม่มีข้อมูล";
    contentAreas[1].textContent = description || "ไม่มีรายละเอียดเพิ่มเติม";

    document.querySelectorAll(".entry-card").forEach(item => {
        item.classList.remove("selected");
    });

    card.classList.add("selected");

    document.getElementById("editCurrentEntry").onclick = () => {
        editEntry(entryId);
    };

    document.getElementById("deleteCurrentEntry").onclick = () => {
        deleteEntry(entryId);
    };
}



// =================================
// ADD ENTRY MODAL CONTROLS
// =================================

const addEntryModal = document.getElementById("addEntryModal");

const addEntryButton = document.getElementById("addEntryButton");
const closeEntryModal = document.getElementById("closeEntryModal");
const cancelEntryModal = document.getElementById("cancelEntryModal");

// เปิด Popup
addEntryButton.addEventListener("click", () => {
    addEntryModal.classList.add("active");
});

// ปิด Popup

function closeAddEntryModal() {

    addEntryModal.classList.remove("active");

    editingEntryId = null;

    document.querySelector(".modal-header h2").textContent = "เพิ่มรายการใหม่";

    document.getElementById("saveEntryButton").textContent = "บันทึกรายการ";
}


closeEntryModal.addEventListener("click", closeAddEntryModal);

cancelEntryModal.addEventListener("click", closeAddEntryModal);

// คลิกพื้นที่ด้านนอกเพื่อปิด Popup
addEntryModal.addEventListener("click", (event) => {
    if (event.target === addEntryModal) {
        closeAddEntryModal();
    }
});

// =================================
// ENTRY DATA STORAGE
// =================================

let currentCategoryTitle = "";
let editingEntryId = null;
function getSavedEntries() {
    try {
        return JSON.parse(
            localStorage.getItem("dndEntries") || "{}"
        );
    } catch (error) {
        return {};
    }
}

function saveEntries(data) {
    localStorage.setItem("dndEntries", JSON.stringify(data));
}

// =================================
// PINNED ENTRIES
// =================================

function getPinnedEntries() {
    try {
        return JSON.parse(
            localStorage.getItem("dndPinnedEntries") || "[]"
        );
    } catch (error) {
        return [];
    }
}

function savePinnedEntries(pinnedEntries) {
    localStorage.setItem(
        "dndPinnedEntries",
        JSON.stringify(pinnedEntries)
    );
}

function isEntryPinned(entryId) {
    return getPinnedEntries().includes(Number(entryId));
}


// =================================
// EDIT ENTRY
// =================================

function editEntry(entryId) {

    if (!entryId) {
        alert("รายการนี้ยังไม่มีข้อมูลที่บันทึกไว้");
        return;
    }

    const allEntries = getSavedEntries();
    const entries = allEntries[currentCategoryTitle] || [];

    const entry = entries.find(item =>
        String(item.id) === String(entryId)
    );

    if (!entry) {
        alert("ไม่พบรายการที่ต้องการแก้ไข");
        return;
    }

    // เก็บ ID ของรายการที่กำลังแก้ไข
    editingEntryId = entry.id;

    // นำข้อมูลเดิมมาใส่ใน Popup
    document.getElementById("newEntryTitle").value = entry.title;

    document.getElementById("newEntrySubtitle").value = entry.subtitle;

    document.getElementById("newEntryDescription").value = entry.description;

    // เปลี่ยนหัวข้อ Popup
    document.querySelector(".modal-header h2").textContent = "แก้ไขรายการ";

    document.getElementById("saveEntryButton").textContent = "บันทึกการแก้ไข";

    // เปิด Popup
    addEntryModal.classList.add("active");
}

 // =================================
 // DELETE ENTRY
 // =================================

function deleteEntry(entryId) {

    if (!entryId) {
        alert("ไม่พบรายการที่ต้องการลบ");
        return;
    }

    const confirmed = confirm(
        "คุณต้องการลบรายการนี้ใช่หรือไม่?"
    );

    if (!confirmed) return;

    const allEntries = getSavedEntries();

    const entries = allEntries[currentCategoryTitle] || [];

    const updatedEntries = entries.filter(item =>
        String(item.id) !== String(entryId)
    );

    allEntries[currentCategoryTitle] = updatedEntries;

    saveEntries(allEntries);

    // อัปเดตรายการบนหน้าจอ
    renderSavedEntries();

    // ล้างรายละเอียดที่กำลังแสดง
    document.getElementById("inlineEntryTitle").textContent = "เลือกรายการข้อมูล";

    document.querySelector(".inline-detail-panel").innerHTML = `
        <div class="detail-placeholder">
            <span>✧</span>
            <p>เลือกรายการด้านบนเพื่อแสดงรายละเอียด</p>
        </div>
    `;

    alert("ลบรายการเรียบร้อยแล้ว");
}

 // =================================
 // SEARCH & SORT ENTRIES
 // =================================

const entrySearchInput = document.getElementById("entrySearchInput");
const entrySortSelect = document.getElementById("entrySortSelect");

function applyEntryControls() {

    const entryGrid = document.querySelector(".entry-grid");

    if (!entryGrid) return;

    const keyword = entrySearchInput
        ? entrySearchInput.value.trim().toLowerCase()
        : "";

    const sortType = entrySortSelect
        ? entrySortSelect.value
        : "az";

    const cards = Array.from(
        entryGrid.querySelectorAll(".entry-card")
    );

    // เรียงลำดับ
    cards.sort((a, b) => {

        const titleA = a.dataset.title || "";
        const titleB = b.dataset.title || "";

        if (sortType === "az") {
            return titleA.localeCompare(titleB, "th");
        }

        if (sortType === "za") {
            return titleB.localeCompare(titleA, "th");
        }

        if (sortType === "latest") {
            const idA = Number(a.dataset.entryId) || 0;
            const idB = Number(b.dataset.entryId) || 0;

            return idB - idA;
        }

        return 0;
    });

    // นำการ์ดกลับเข้า Grid ตามลำดับใหม่
    cards.forEach(card => {

        entryGrid.appendChild(card);

        const title = (card.dataset.title || "").toLowerCase();
        const subtitle = (card.dataset.subtitle || "").toLowerCase();
        const description = (card.dataset.description || "").toLowerCase();

        const isMatch =
            title.includes(keyword) ||
            subtitle.includes(keyword) ||
            description.includes(keyword);

        card.style.display = isMatch ? "" : "none";
    });

    // ตรวจสอบสถานะรายการที่แสดงอยู่
    const emptyMessage = document.getElementById("entryEmptyMessage");

    if (emptyMessage) {

        const visibleCards = cards.filter(card =>
            card.style.display !== "none"
        );

        if (visibleCards.length === 0) {

            emptyMessage.style.display = "block";

            if (keyword) {
                emptyMessage.querySelector("h3").textContent =
                    "ไม่พบรายการที่ค้นหา";

                emptyMessage.querySelector("p").textContent =
                    "ลองเปลี่ยนคำค้นหาอีกครั้ง";
            } else {
                emptyMessage.querySelector("h3").textContent =
                    "ยังไม่มีรายการข้อมูล";

                emptyMessage.querySelector("p").textContent =
                    "เริ่มต้นด้วยการเพิ่มรายการแรกของคุณ";
            }

        } else {
            emptyMessage.style.display = "none";
        }
    }
}
    

// ค้นหาทันทีเมื่อพิมพ์
if (entrySearchInput) {
    entrySearchInput.addEventListener("input", () => {
        applyEntryControls();
    });
}

// เรียงลำดับเมื่อเปลี่ยนตัวเลือก
if (entrySortSelect) {
    entrySortSelect.addEventListener("change", () => {
        applyEntryControls();
    });
}
// =================================
// CATEGORY MODAL
// =================================

const addCategoryModal = document.getElementById("addCategoryModal");
const addCategoryButton = document.getElementById("addCategoryButton");
const closeCategoryModal = document.getElementById("closeCategoryModal");
const cancelCategoryModal = document.getElementById("cancelCategoryModal");

// เปิดหน้าต่าง
addCategoryButton.addEventListener("click", () => {
    addCategoryModal.classList.add("active");
});

// ปิดหน้าต่าง
function closeAddCategoryModal() {
    addCategoryModal.classList.remove("active");

    editingCategoryId = null;

    document.getElementById("newCategoryTitle").value = "";
    document.getElementById("newCategoryDescription").value = "";

    addCategoryModal.querySelector(".modal-header h2").textContent = "เพิ่มหมวดหมู่ใหม่";
    document.getElementById("saveCategoryButton").textContent = "บันทึกหมวดหมู่";
}

// ปุ่ม X
closeCategoryModal.addEventListener("click", closeAddCategoryModal);

// ปุ่มยกเลิก
cancelCategoryModal.addEventListener("click", closeAddCategoryModal);

// คลิกพื้นที่ด้านนอกเพื่อปิด
addCategoryModal.addEventListener("click", (event) => {
    if (event.target === addCategoryModal) {
        closeAddCategoryModal();
    }
});
// =================================
// CATEGORY STORAGE
// =================================
let editingCategoryId = null;
function getSavedCategories() {
    try {
        return JSON.parse(localStorage.getItem("dndCategories") || "[]");
    } catch (error) {
        return [];
    }
}

function saveCategories(categories) {
    localStorage.setItem("dndCategories", JSON.stringify(categories));
}
// =================================
// RENDER SAVED CATEGORIES
// =================================


function renderSavedCategories() {

    const libraryGrid = document.querySelector(".library-grid");

    if (!libraryGrid) return;

    libraryGrid.querySelectorAll(".generated-category-card")
        .forEach(card => card.remove());

    const categories = getSavedCategories();
    const searchInput = document.getElementById("categorySearchInput");

const searchText = searchInput
    ? searchInput.value.trim().toLowerCase()
    : "";

const filteredCategories = categories.filter(category =>
    category.title.toLowerCase().includes(searchText) ||
    (category.description || "").toLowerCase().includes(searchText)
);  
const emptyMessage = document.getElementById("categoryEmptyMessage");

if (emptyMessage) {
    const hasSearch = searchText.length > 0;

    if (filteredCategories.length === 0 && hasSearch) {
        emptyMessage.style.display = "block";
    } else {
        emptyMessage.style.display = "none";
    }
}
    filteredCategories.forEach(category => {

        const card = document.createElement("div");

        card.className = "library-card generated-category-card";

        card.dataset.title = category.title;
        card.dataset.description = category.description;

        card.innerHTML = `
            <span>✧</span>
            <h4></h4>
            <p></p>

            <div class="category-management-buttons">
                <button class="edit-category-button">
                    ✎ แก้ไข
                </button>

                <button class="delete-category-button">
                    ลบ
                </button>
            </div>
        `;

        card.querySelector("h4").textContent = category.title;
        card.querySelector("p").textContent =
            category.description || "ยังไม่มีข้อมูล";

        // คลิกการ์ดเพื่อเปิดหมวดหมู่
        card.addEventListener("click", () => {
            openCategory(card);
        });

        // ปุ่มแก้ไข
        card.querySelector(".edit-category-button")
            .addEventListener("click", (event) => {
                event.stopPropagation();
                editCategory(category.id);
            });

        // ปุ่มลบ
        card.querySelector(".delete-category-button")
            .addEventListener("click", (event) => {
                event.stopPropagation();
                deleteCategory(category.id);
            });

        libraryGrid.appendChild(card);
    });
}
function editCategory(categoryId) {
    const categories = getSavedCategories();

    const category = categories.find(item => item.id === categoryId);

    if (!category) return;

    editingCategoryId = categoryId;

    document.getElementById("newCategoryTitle").value = category.title;
    document.getElementById("newCategoryDescription").value = category.description;

    addCategoryModal.querySelector(".modal-header h2").textContent = "แก้ไขหมวดหมู่";
    document.getElementById("saveCategoryButton").textContent = "บันทึกการแก้ไข";

    addCategoryModal.classList.add("active");
}
// =================================
// SAVE NEW CATEGORY
// =================================


document.getElementById("saveCategoryButton").addEventListener("click", () => {
    const title = document.getElementById("newCategoryTitle").value.trim();
    const description = document.getElementById("newCategoryDescription").value.trim();

    if (!title) {
        alert("กรุณากรอกชื่อหมวดหมู่");
        return;
    }

    const categories = getSavedCategories();

    // ตรวจสอบชื่อซ้ำ โดยไม่นับหมวดหมู่ที่กำลังแก้ไข
    const isDuplicate = categories.some(category =>
        category.title.toLowerCase() === title.toLowerCase() &&
        category.id !== editingCategoryId
    );

    if (isDuplicate) {
        alert("มีหมวดหมู่นี้อยู่แล้ว");
        return;
    }

    // กรณีแก้ไขหมวดหมู่
    if (editingCategoryId !== null) {
        const category = categories.find(item => item.id === editingCategoryId);

        if (!category) return;

        const oldTitle = category.title;

        // เปลี่ยนชื่อและคำอธิบาย
        category.title = title;
        category.description = description;

        // ย้ายรายการเดิมไปยังชื่อหมวดหมู่ใหม่
        if (oldTitle !== title) {
            const allEntries = getSavedEntries();

            if (allEntries[oldTitle]) {
                allEntries[title] = allEntries[oldTitle];
                delete allEntries[oldTitle];
                saveEntries(allEntries);
            }

            // อัปเดตชื่อหมวดหมู่ที่กำลังเปิดอยู่
            if (currentCategoryTitle === oldTitle) {
                currentCategoryTitle = title;
                document.getElementById("categoryTitle").textContent = title;
            }
        }

        saveCategories(categories);
        closeAddCategoryModal();
        renderSavedCategories();

        alert("แก้ไขหมวดหมู่เรียบร้อยแล้ว");
        return;
    }

    // กรณีเพิ่มหมวดหมู่ใหม่
    categories.push({
        id: Date.now(),
        title,
        description
    });

    saveCategories(categories);

    closeAddCategoryModal();
    renderSavedCategories();

    alert("เพิ่มหมวดหมู่เรียบร้อยแล้ว");
});

function deleteCategory(categoryId) {
    const categories = getSavedCategories();

    const category = categories.find(item => item.id === categoryId);

    if (!category) return;

    const confirmed = confirm(
        `คุณต้องการลบหมวดหมู่ "${category.title}" ใช่หรือไม่?\n\nรายการทั้งหมดภายในหมวดหมู่นี้จะถูกลบด้วย และไม่สามารถกู้คืนได้`
    );

    if (!confirmed) return;

    // ลบหมวดหมู่
    const updatedCategories = categories.filter(
        item => item.id !== categoryId
    );

    saveCategories(updatedCategories);

    // ลบรายการทั้งหมดภายในหมวดหมู่
    const allEntries = getSavedEntries();

    delete allEntries[category.title];

    saveEntries(allEntries);

    // ถ้ากำลังเปิดหมวดหมู่ที่ถูกลบ ให้กลับหน้าคลังข้อมูล
    if (currentCategoryTitle === category.title) {
        currentCategoryTitle = "";

        const detailPanel = document.querySelector(".inline-detail-panel");

        if (detailPanel) {
            detailPanel.innerHTML = "";
        }

        changePage("reference");
    }

    // แสดงหมวดหมู่ที่เหลือ
    renderSavedCategories();

    alert("ลบหมวดหมู่เรียบร้อยแล้ว");
}
document.getElementById("categorySearchInput")
    .addEventListener("input", () => {
        renderSavedCategories();
    });

// =================================
// GLOBAL SEARCH
// =================================

const globalSearchInput = document.getElementById("globalSearchInput");
const globalSearchResults = document.getElementById("globalSearchResults");

function searchAllEntries(keyword) {
    const categories = getSavedCategories();
    const allEntries = getSavedEntries();
    const results = [];

    categories.forEach(category => {
        const categoryTitle = (category.title || "").toLowerCase();
        const categoryDescription = (category.description || "").toLowerCase();

        // ค้นหาชื่อและคำอธิบายหมวดหมู่
        if (
            categoryTitle.includes(keyword) ||
            categoryDescription.includes(keyword)
        ) {
            results.push({
                type: "category",
                category: category
            });
        }

        // ค้นหารายการภายในหมวดหมู่
        const entries = allEntries[category.title] || [];

        entries.forEach(entry => {
            const title = (entry.title || "").toLowerCase();
            const subtitle = (entry.subtitle || "").toLowerCase();
            const description = (entry.description || "").toLowerCase();

            if (
                title.includes(keyword) ||
                subtitle.includes(keyword) ||
                description.includes(keyword)
            ) {
                results.push({
                    type: "entry",
                    entry: entry,
                    category: category
                });
            }
        });
    });

    return results;
}

// ค้นหาทันทีเมื่อพิมพ์
if (globalSearchInput) {

    globalSearchInput.addEventListener("input", () => {

        const keyword = globalSearchInput.value.trim().toLowerCase();

        globalSearchResults.innerHTML = "";

        if (!keyword) return;

        const results = searchAllEntries(keyword);

        if (results.length === 0) {

            globalSearchResults.innerHTML = `
                <div class="global-search-empty">
                    <span>✧</span>
                    <p>ไม่พบข้อมูลที่ค้นหา</p>
                </div>
            `;

            return;
        }


results.forEach(result => {

    const card = document.createElement("div");
    card.className = "global-search-card";

    const isCategory = result.type === "category";

    card.innerHTML = `
        <div class="global-search-info">
            <h4></h4>
            <p></p>
        </div>
        <span>›</span>
    `;

    card.querySelector("h4").textContent = isCategory
        ? result.category.title
        : result.entry.title;

    card.querySelector("p").textContent = isCategory
        ? "หมวดหมู่"
        : `รายการใน ${result.category.title}`;

    card.addEventListener("click", () => {

        currentCategoryTitle = result.category.title;

        document.getElementById("categoryTitle").textContent =
            result.category.title;

        document.getElementById("categoryDescription").textContent =
            result.category.description || "";

        changePage("category-detail");
        renderSavedEntries();

        if (!isCategory) {
            const targetCard = document.querySelector(
                `.generated-entry-card[data-entry-id="${result.entry.id}"]`
            );

            if (targetCard) {
                openEntry(targetCard);
            }
        }

        globalSearchInput.value = "";
        globalSearchResults.innerHTML = "";
        updateClearSearchButton();
    });

    globalSearchResults.appendChild(card);

});


    });

}
// =================================
// GLOBAL SEARCH - CLOSE RESULTS
// =================================

// คลิกพื้นที่อื่นเพื่อซ่อนผลการค้นหา
document.addEventListener("click", (event) => {
    const searchContainer = document.querySelector(".search-container");

    if (
        searchContainer &&
        !searchContainer.contains(event.target) &&
        !globalSearchResults.contains(event.target)
    ) {
        globalSearchResults.innerHTML = "";
    }
});

// กด ESC เพื่อล้างคำค้นหา
if (globalSearchInput) {
    globalSearchInput.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            globalSearchInput.value = "";
            globalSearchResults.innerHTML = "";
            globalSearchInput.blur();
        }
    });
}
// =================================
// GLOBAL SEARCH - CLEAR BUTTON
// =================================

const clearGlobalSearch = document.getElementById("clearGlobalSearch");

// แสดงหรือซ่อนปุ่มล้างคำค้นหา
function updateClearSearchButton() {
    if (!globalSearchInput || !clearGlobalSearch) return;

    clearGlobalSearch.style.display =
        globalSearchInput.value.length > 0 ? "block" : "none";
}

// ตรวจสอบทุกครั้งที่พิมพ์
if (globalSearchInput) {
    globalSearchInput.addEventListener("input", updateClearSearchButton);
}

// กดปุ่มเพื่อล้างคำค้นหา
if (clearGlobalSearch) {
    clearGlobalSearch.addEventListener("click", () => {
        globalSearchInput.value = "";
        globalSearchResults.innerHTML = "";

        updateClearSearchButton();
        globalSearchInput.focus();
    });
}

// ตรวจสอบสถานะตอนเปิดเว็บ
updateClearSearchButton();
    // โหลดหมวดหมู่ที่บันทึกไว้
renderSavedCategories();
