
document.addEventListener('DOMContentLoaded', function () {
    const reportForm = document.getElementById('reportForm');
    if (reportForm) {
        reportForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // Simulate form submission
            alert('✅ Report submitted successfully! Thank you for reporting. Our IT team will review it soon.');
            reportForm.reset();
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId !== '#') {
                e.preventDefault();
                const target = document.querySelector(targetId);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });

    let formChanged = false;
    const formInputs = document.querySelectorAll('#reportForm input, #reportForm select, #reportForm textarea');
    formInputs.forEach(input => {
        input.addEventListener('input', () => { formChanged = true; });
    });

    window.addEventListener('beforeunload', function (e) {
        if (formChanged) {
            e.preventDefault();
            e.returnValue = '';
        }
    });

    console.log('✅ NetHelp System Loaded Successfully!');
});