sap.ui.define([], function () {
    "use strict";

    return {

        //  Check if comments array is empty
        isCommentsEmpty: function (aComments) {
            return !aComments || aComments.length === 0;
        },

        // //  Optional: format date nicely
        formatDate: function (sDate) {
            if (!sDate) return "";
            return new Date(sDate).toLocaleString();
        }

    };
});
