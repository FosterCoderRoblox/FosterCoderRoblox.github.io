// Accordion toggle logic — DEV STACK & SPECS / CURRENTLY WORKING ON
document.querySelectorAll('.accordion-item').forEach((item) => {
    const header = item.querySelector('.accordion-header');
    const body = item.querySelector('.accordion-body');

    header.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');

        // close other open items for a cleaner single-open accordion
        item.parentElement.querySelectorAll('.accordion-item.open').forEach((openItem) => {
            if (openItem !== item) {
                openItem.classList.remove('open');
                openItem.querySelector('.accordion-body').style.maxHeight = null;
            }
        });

        if (isOpen) {
            item.classList.remove('open');
            body.style.maxHeight = null;
        } else {
            item.classList.add('open');
            body.style.maxHeight = body.scrollHeight + 40 + 'px';
        }
    });
});
