sap.ui.define([], function () {
    "use strict";

    return {
        formatStockState: function (units) {
            if (units === 0) {
                return "Error";      // red
            } else if (units > 0 && units < 20) {
                return "Warning";    // yellow
            } else {
                return "Success";    // green
            }
        }
    };
});
