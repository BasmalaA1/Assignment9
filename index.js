var savedData = localStorage.getItem("contactHubData");
var contacts = savedData ? JSON.parse(savedData) : [];

var editContactId = null;

var selectedPhotoData = "";

var pendingDeleteId = null;

var successTimer = null;

var addContactBtn = document.getElementById("addContactBtn");
var contactModal = document.getElementById("contactModal");
var closeModalBtn = document.getElementById("closeModalBtn");
var cancelModalBtn = document.getElementById("cancelModalBtn");
var modalTitle = document.getElementById("modalTitle");

var changePhotoBtn = document.getElementById("changePhotoBtn");
var photoFileInput = document.getElementById("photoFileInput");
var avatarPreview = document.getElementById("avatarPreview");

var contactForm = document.getElementById("contactForm");
var nameInput = document.getElementById("contactName");
var phoneInput = document.getElementById("contactPhone");
var emailInput = document.getElementById("contactEmail");
var addressInput = document.getElementById("contactAddress");
var groupInput = document.getElementById("contactGroup");
var notesInput = document.getElementById("contactNotes");
var favInput = document.getElementById("contactFavorite");
var emgInput = document.getElementById("contactEmergency");

var nameError = document.getElementById("nameError");
var phoneError = document.getElementById("phoneError");
var emailError = document.getElementById("emailError");

var searchInput = document.getElementById("searchInput");
var contactsList = document.getElementById("contactsList");
var favoritesList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");

var totalCount = document.getElementById("totalCount");
var favoritesCount = document.getElementById("favoritesCount");
var emergencyCount = document.getElementById("emergencyCount");
var contactsCountText = document.getElementById("contactsCountText");

var deleteModal = document.getElementById("deleteModal");
var deleteContactName = document.getElementById("deleteContactName");
var confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
var cancelDeleteBtn = document.getElementById("cancelDeleteBtn");

var successModal = document.getElementById("successModal");
var successTitle = document.getElementById("successTitle");
var successMessage = document.getElementById("successMessage");
var closeSuccessBtn = document.getElementById("closeSuccessBtn");

var duplicateModal = document.getElementById("duplicateModal");
var duplicateMessage = document.getElementById("duplicateMessage");
var closeDuplicateBtn = document.getElementById("closeDuplicateBtn");

function saveToLocalStorage() {
    localStorage.setItem("contactHubData", JSON.stringify(contacts));
}

function updateAvatarPreview(photoUrl) {
    if (photoUrl) {
        avatarPreview.innerHTML = '<img src="' + photoUrl + '" alt="Contact Avatar">';
    } else {
        avatarPreview.innerHTML = '<i class="fa-solid fa-user"></i>';
    }
}

changePhotoBtn.addEventListener("click", function () {
    photoFileInput.click();
});

photoFileInput.addEventListener("change", function () {
    var file = photoFileInput.files[0];
    if (!file) {
        return;
    }

    var reader = new FileReader();
    reader.onload = function () {
        selectedPhotoData = reader.result;
        updateAvatarPreview(selectedPhotoData);
    };
    reader.readAsDataURL(file);
});

function openModal(contactToEdit) {
    clearErrors();
    contactForm.reset();

    if (contactToEdit) {
        editContactId = contactToEdit.id;
        selectedPhotoData = contactToEdit.photo || "";
        modalTitle.textContent = "Edit Contact";
        nameInput.value = contactToEdit.name;
        phoneInput.value = contactToEdit.phone;
        emailInput.value = contactToEdit.email || "";
        addressInput.value = contactToEdit.address || "";
        groupInput.value = contactToEdit.group || "";
        notesInput.value = contactToEdit.notes || "";
        favInput.checked = contactToEdit.isFavorite;
        emgInput.checked = contactToEdit.isEmergency;
    } else {
        editContactId = null;
        selectedPhotoData = "";
        modalTitle.textContent = "Add New Contact";
    }

    updateAvatarPreview(selectedPhotoData);
    contactModal.classList.add("show");
}

function closeModal() {
    contactModal.classList.remove("show");
    editContactId = null;
    selectedPhotoData = "";
}

addContactBtn.addEventListener("click", function () {
    openModal(null);
});

closeModalBtn.addEventListener("click", function () {
    closeModal();
});

cancelModalBtn.addEventListener("click", function () {
    closeModal();
});

contactModal.addEventListener("click", function (e) {
    if (e.target === contactModal) {
        closeModal();
    }
});

function showSuccessModal(titleText, msgText) {
    successTitle.textContent = titleText;
    successMessage.textContent = msgText;
    successModal.classList.add("show");

    if (successTimer) {
        clearTimeout(successTimer);
    }

    successTimer = setTimeout(function () {
        successModal.classList.remove("show");
    }, 2000);
}

closeSuccessBtn.addEventListener("click", function () {
    successModal.classList.remove("show");
});

successModal.addEventListener("click", function (e) {
    if (e.target === successModal) {
        successModal.classList.remove("show");
    }
});

function showDuplicateModal(existingName) {
    duplicateMessage.textContent =
        "A contact with this phone number already exists: " + existingName;
    duplicateModal.classList.add("show");
}

closeDuplicateBtn.addEventListener("click", function () {
    duplicateModal.classList.remove("show");
});

duplicateModal.addEventListener("click", function (e) {
    if (e.target === duplicateModal) {
        duplicateModal.classList.remove("show");
    }
});

function findDuplicateContact(phoneValue, ignoreId) {
    var cleanPhone = phoneValue.replace(/\s+/g, "");
    for (var i = 0; i < contacts.length; i++) {
        var currentClean = contacts[i].phone.replace(/\s+/g, "");
        var isSamePhone = currentClean === cleanPhone;
        var isDifferentPerson = ignoreId === null || contacts[i].id !== ignoreId;

        if (isSamePhone && isDifferentPerson) {
            return contacts[i];
        }
    }
    return null;
}

function clearErrors() {
    nameError.textContent = "";
    phoneError.textContent = "";
    emailError.textContent = "";
}

function validateInputs(name, phone, email) {
    clearErrors();
    var isValid = true;

    if (name.trim().length < 2) {
        nameError.textContent = "Please enter at least 2 characters.";
        isValid = false;
    }

    var phoneRegex = /^[0-9+\-\s]{7,15}$/;
    if (!phoneRegex.test(phone.trim())) {
        phoneError.textContent = "Please enter a valid phone number.";
        isValid = false;
    }

    if (email.trim() !== "") {
        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            emailError.textContent = "Please enter a valid email address.";
            isValid = false;
        }
    }

    return isValid;
}

contactForm.addEventListener("submit", function (e) {
    e.preventDefault();

    var name = nameInput.value.trim();
    var phone = phoneInput.value.trim();
    var email = emailInput.value.trim();
    var address = addressInput.value.trim();
    var group = groupInput.value;
    var notes = notesInput.value.trim();
    var isFavorite = favInput.checked;
    var isEmergency = emgInput.checked;

    if (!validateInputs(name, phone, email)) {
        return;
    }

    var duplicatePerson = findDuplicateContact(phone, editContactId);
    if (duplicatePerson !== null) {
        showDuplicateModal(duplicatePerson.name);
        return;
    }

    if (editContactId !== null) {
        for (var i = 0; i < contacts.length; i++) {
            if (contacts[i].id === editContactId) {
                contacts[i].name = name;
                contacts[i].phone = phone;
                contacts[i].email = email;
                contacts[i].address = address;
                contacts[i].group = group;
                contacts[i].notes = notes;
                contacts[i].photo = selectedPhotoData;
                contacts[i].isFavorite = isFavorite;
                contacts[i].isEmergency = isEmergency;
                break;
            }
        }

        saveToLocalStorage();
        renderAll();
        closeModal();
        showSuccessModal("Updated!", "Contact has been updated successfully.");
    } else {
        var newContact = {
            id: Date.now(),
            name: name,
            phone: phone,
            email: email,
            address: address,
            group: group,
            notes: notes,
            photo: selectedPhotoData,
            isFavorite: isFavorite,
            isEmergency: isEmergency
        };
        contacts.push(newContact);

        saveToLocalStorage();
        renderAll();
        closeModal();
        showSuccessModal("Added!", "Contact has been added successfully.");
    }
});

function deleteContact(id) {
    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id === id) {
            pendingDeleteId = id;
            deleteContactName.textContent = contacts[i].name;
            deleteModal.classList.add("show");
            break;
        }
    }
}

function closeDeleteModal() {
    deleteModal.classList.remove("show");
    pendingDeleteId = null;
}

confirmDeleteBtn.addEventListener("click", function () {
    if (pendingDeleteId === null) {
        return;
    }

    var updatedContacts = [];
    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id !== pendingDeleteId) {
            updatedContacts.push(contacts[i]);
        }
    }

    contacts = updatedContacts;
    saveToLocalStorage();
    renderAll();
    closeDeleteModal();
    showSuccessModal("Deleted!", "Contact has been deleted successfully.");
});

cancelDeleteBtn.addEventListener("click", function () {
    closeDeleteModal();
});

deleteModal.addEventListener("click", function (e) {
    if (e.target === deleteModal) {
        closeDeleteModal();
    }
});

function toggleFavorite(id) {
    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id === id) {
            contacts[i].isFavorite = !contacts[i].isFavorite;
            break;
        }
    }
    saveToLocalStorage();
    renderAll();
}

function toggleEmergency(id) {
    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id === id) {
            contacts[i].isEmergency = !contacts[i].isEmergency;
            break;
        }
    }
    saveToLocalStorage();
    renderAll();
}

searchInput.addEventListener("input", function () {
    renderContacts();
});

function getInitials(name) {
    var parts = name.trim().split(/\s+/);
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderStats() {
    var favCount = 0;
    var emgCount = 0;

    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].isFavorite) {
            favCount++;
        }
        if (contacts[i].isEmergency) {
            emgCount++;
        }
    }

    totalCount.textContent = contacts.length;
    favoritesCount.textContent = favCount;
    emergencyCount.textContent = emgCount;
    contactsCountText.textContent = contacts.length;
}

function renderContacts() {
    var query = searchInput.value.trim().toLowerCase();
    var filteredContacts = [];

    for (var i = 0; i < contacts.length; i++) {
        var c = contacts[i];
        var matchName = c.name.toLowerCase().indexOf(query) !== -1;
        var matchPhone = c.phone.toLowerCase().indexOf(query) !== -1;
        var matchEmail = c.email && c.email.toLowerCase().indexOf(query) !== -1;

        if (matchName || matchPhone || matchEmail) {
            filteredContacts.push(c);
        }
    }

    if (filteredContacts.length === 0) {
        contactsList.classList.remove("has-contacts");
        contactsList.innerHTML =
            '<div class="empty-state">' +
                '<div class="empty-icon">' +
                    '<i class="fa-solid fa-address-book"></i>' +
                '</div>' +
                '<h3>No contacts found</h3>' +
                '<p>Click "Add Contact" to get started</p>' +
            '</div>';
        return;
    }

    contactsList.classList.add("has-contacts");
    var htmlContent = "";

    for (var j = 0; j < filteredContacts.length; j++) {
        var contact = filteredContacts[j];
        var initials = getInitials(contact.name);
        var avatarContent = contact.photo
            ? '<img src="' + contact.photo + '" alt="' + contact.name + '">'
            : initials;

        htmlContent +=
            '<div class="contact-card">' +
                '<div>' +
                    '<div class="contact-top">' +
                        '<div class="avatar-wrapper">' +
                            '<div class="contact-avatar">' + avatarContent + '</div>' +
                            (contact.isFavorite ? '<span class="mini-corner-badge corner-fav" title="Favorite"><i class="fa-solid fa-star"></i></span>' : "") +
                            (contact.isEmergency ? '<span class="mini-corner-badge corner-emg" title="Emergency"><i class="fa-solid fa-heart-pulse"></i></span>' : "") +
                        '</div>' +
                        '<div class="contact-meta">' +
                            '<h3 class="contact-name">' + contact.name + '</h3>' +
                            '<div class="contact-phone-line">' +
                                '<i class="fa-solid fa-phone" style="color:#059669; font-size:11px;"></i>' +
                                '<span>' + contact.phone + '</span>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="contact-details" style="margin-top: 14px;">' +
                        (contact.email ? '<p><span class="detail-icon icon-mail"><i class="fa-solid fa-envelope"></i></span> ' + contact.email + '</p>' : "") +
                        (contact.address ? '<p><span class="detail-icon icon-loc"><i class="fa-solid fa-location-dot"></i></span> ' + contact.address + '</p>' : "") +
                        (contact.notes ? '<p><span class="detail-icon icon-note"><i class="fa-solid fa-note-sticky"></i></span> ' + contact.notes + '</p>' : "") +
                    '</div>' +
                    '<div class="contact-badges">' +
                        (contact.group ? '<span class="badge badge-group">' + contact.group + '</span>' : "") +
                        (contact.isEmergency ? '<span class="badge badge-emg"><i class="fa-solid fa-heart-pulse"></i> Emergency</span>' : "") +
                    '</div>' +
                '</div>' +
                '<div class="contact-actions">' +
                    '<div class="quick-links">' +
                        '<a href="tel:' + contact.phone + '" class="action-link call-link" title="Call">' +
                            '<i class="fa-solid fa-phone"></i>' +
                        '</a>' +
                        (contact.email ? '<a href="mailto:' + contact.email + '" class="action-link mail-link" title="Send Email"><i class="fa-solid fa-envelope"></i></a>' : "") +
                    '</div>' +
                    '<div class="right-actions">' +
                        '<button class="icon-action-btn ' + (contact.isFavorite ? "fav-active" : "") + '" onclick="toggleFavorite(' + contact.id + ')" title="Toggle Favorite">' +
                            '<i class="fa-solid fa-star"></i>' +
                        '</button>' +
                        '<button class="icon-action-btn ' + (contact.isEmergency ? "emg-active" : "") + '" onclick="toggleEmergency(' + contact.id + ')" title="Toggle Emergency">' +
                            '<i class="fa-solid fa-heart-pulse"></i>' +
                        '</button>' +
                        '<button class="icon-action-btn" onclick="startEdit(' + contact.id + ')" title="Edit Contact">' +
                            '<i class="fa-solid fa-pen"></i>' +
                        '</button>' +
                        '<button class="icon-action-btn delete-btn" onclick="deleteContact(' + contact.id + ')" title="Delete Contact">' +
                            '<i class="fa-solid fa-trash"></i>' +
                        '</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
    }

    contactsList.innerHTML = htmlContent;
}

function startEdit(id) {
    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id === id) {
            openModal(contacts[i]);
            break;
        }
    }
}

function renderSidebarLists() {
    var favHtml = "";
    var emgHtml = "";

    for (var i = 0; i < contacts.length; i++) {
        var c = contacts[i];
        var initials = getInitials(c.name);
        var miniAvatar = c.photo
            ? '<img src="' + c.photo + '" alt="' + c.name + '">'
            : initials;

        if (c.isFavorite) {
            favHtml +=
                '<div class="sidebar-item fav-item">' +
                    '<div class="sidebar-left">' +
                        '<div class="mini-avatar">' + miniAvatar + '</div>' +
                        '<div>' +
                            '<strong>' + c.name + '</strong>' +
                            '<span>' + c.phone + '</span>' +
                        '</div>' +
                    '</div>' +
                    '<a href="tel:' + c.phone + '" class="action-link call-link" title="Call">' +
                        '<i class="fa-solid fa-phone"></i>' +
                    '</a>' +
                '</div>';
        }

        if (c.isEmergency) {
            emgHtml +=
                '<div class="sidebar-item emg-item">' +
                    '<div class="sidebar-left">' +
                        '<div class="mini-avatar" style="background: linear-gradient(135deg, #f01449, #e11d48);">' + miniAvatar + '</div>' +
                        '<div>' +
                            '<strong>' + c.name + '</strong>' +
                            '<span>' + c.phone + '</span>' +
                        '</div>' +
                    '</div>' +
                    '<a href="tel:' + c.phone + '" class="action-link call-link" title="Emergency Call">' +
                        '<i class="fa-solid fa-phone"></i>' +
                    '</a>' +
                '</div>';
        }
    }

    favoritesList.innerHTML = favHtml !== "" ? favHtml : '<p class="widget-empty">No favorites yet</p>';
    emergencyList.innerHTML = emgHtml !== "" ? emgHtml : '<p class="widget-empty">No emergency contacts</p>';
}

function renderAll() {
    renderStats();
    renderContacts();
    renderSidebarLists();
}

renderAll();