(function () {
    "use strict";

    var ALLOWED_DESTINATION = "https://sites.google.com/view/idschool/biographie";

    if (window.top !== window.self) {
        window.top.location = window.self.location;
    }

    var btn = document.getElementById("access-btn");
    if (btn) {
        btn.addEventListener("click", function () {
            window.location.href = ALLOWED_DESTINATION;
        });
    }
})();
