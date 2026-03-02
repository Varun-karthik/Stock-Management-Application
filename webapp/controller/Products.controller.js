sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "project4/controller/formatStockClass",
    "sap/ui/model/Filter",
    "sap/m/MessageBox"
], function (Controller, formatStockClass, Filter, MessageBox) {
    "use strict";

    return Controller.extend("project4.controller.Products", {

        formatter: formatStockClass,
        _currentFilterKey: "All",

        onInit: function () {
            this._selectedIds = new Set();   //  store selected IDs safely
            this._loadProducts();
        },

        _loadProducts: function () {
            const oView = this.getView();
            const oProductsModel = this.getOwnerComponent().getModel("products");

            oView.setBusy(true);
            oProductsModel.setProperty("/busy", true);

            const oODataModel = this.getOwnerComponent().getModel();

            oODataModel.read("/Products", {
                success: (oData) => {
                    oProductsModel.setProperty("/Products", oData.results);
                    this._updateCounts();
                    oView.setBusy(false);
                    oProductsModel.setProperty("/busy", false);
                },
                error: () => {
                    MessageBox.error("Failed to load products");
                    oView.setBusy(false);
                    oProductsModel.setProperty("/busy", false);
                }
            });
        },

        // Track selection safely (UI5 clears selection after filtering)
        // onSelectionChange: function () {
        //     const oTable = this.byId("productsTable");
        //     const aSelected = oTable.getSelectedContexts();

        //     this._selectedIds = new Set(
        //         aSelected.map(ctx => ctx.getObject().ProductID)
        //     );

        //     this._updateCounts();
        // },

        onChange: function (oEvent) {
            const sKey = oEvent.getParameter("key");
            this._currentFilterKey = sKey;

            const oTable = this.byId("productsTable");
            const oBinding = oTable.getBinding("items");
            const aSelected = oTable.getSelectedContexts();

            this._selectedIds = new Set(
                aSelected.map(ctx => ctx.getObject().ProductID)
            );
            let aFilters = [];

            // ✅ Normal filters
            if (sKey === "Ok") {
                aFilters.push(new Filter("UnitsInStock", "GE", 20));
            } else if (sKey === "Average") {
                aFilters.push(new Filter("UnitsInStock", "BT", 1, 19));
            } else if (sKey === "OutOfStock") {
                aFilters.push(new Filter("UnitsInStock", "EQ", 0));
            }

            // ✅ Selected Items
            else if (sKey === "Selecteditems") {

                if (this._selectedIds.size === 0) {
                    MessageBox.show("No items selected");
                    return;
                }

                const aFilters = [...this._selectedIds].map(id =>
                    new Filter("ProductID", "EQ", id)
                );

                oBinding.filter([
                    new Filter({ filters: aFilters, and: false })
                ]);

                // this._updateCounts();
                return;
            }

            //  Non‑Selected Items
            else if (sKey === "NonSelecteditems") {

                if (this._selectedIds.size === 0) {
                    MessageBox.show("No items selected");
                    return;
                }

                const aFilters = [...this._selectedIds].map(id =>
                    new Filter("ProductID", "NE", id)
                );

                oBinding.filter([
                    new Filter({ filters: aFilters, and: true })
                ]);

                // this._updateCounts();
                return;
            }

            // ✅ All
            oBinding.filter(aFilters);
            this._updateCounts();
        },

        // ✅ Updated counts (correct Selected + Non‑Selected)
        _updateCounts: function () {
            const oProductsModel = this.getView().getModel("products");
            const aProducts = oProductsModel.getProperty("/Products");

            let iTotal = aProducts.length;
            let iOk = 0, iAvg = 0, iOut = 0;

            aProducts.forEach(oProduct => {
                const iUnits = oProduct.UnitsInStock;

                if (iUnits === 0) iOut++;
                else if (iUnits < 20) iAvg++;
                else iOk++;
            });

            const selectedCount = this._selectedIds.size;
            const unselectedCount = iTotal - selectedCount;

            oProductsModel.setProperty("/Counts", {
                Total: iTotal,
                Ok: iOk,
                Average: iAvg,
                OutOfStock: iOut,
                Selecteditems: selectedCount,
                NotSelecteditems: unselectedCount
            });
        },

        Order: function () {
            const oTable = this.byId("productsTable");
            const aSelected = oTable.getSelectedContexts();

            if (!aSelected.length) {
                MessageBox.warning("Please select products to order");
                return;
            }

            aSelected.forEach(ctx => {
                const units = ctx.getProperty("UnitsInStock");
                ctx.getModel().setProperty(ctx.getPath() + "/UnitsInStock", units + 1);
            });

            this._updateCounts();
        },

        Remove: function () {
            const oTable = this.byId("productsTable");
            const aSelected = oTable.getSelectedContexts();

            if (!aSelected.length) {
                MessageBox.warning("Please select products to remove");
                return;
            }

            aSelected.forEach(ctx => {
                const units = ctx.getProperty("UnitsInStock");
                ctx.getModel().setProperty(ctx.getPath() + "/UnitsInStock", Math.max(0, units - 1));
            });

            this._updateCounts();
        },

        Navigation: function (oEvent) {
            const ctx = oEvent.getSource().getBindingContext("products");
            const product = ctx.getObject();
            this.getOwnerComponent().getRouter().navTo("View2", { PId: product.ProductID });
        },
        Download: function(){
            var oTable = this.byId("productsTable");                                       

        //    var aData = oModel.getProperty("/Products");         // get all rows and download all rows irrespective of selected items

            var aSelectedItems=oTable.getSelectedItems(); 
            if(aSelectedItems.length===0){
                MessageBox.warning("Select atleast one item from table")
                return;
            }
            var aData = aSelectedItems.map(function (item) {
            return item.getBindingContext("products").getObject();
            });

            // This commented code will not run because the column header names are different from JSON Model and Table
            // For Example in table it is "Product Name" but in JSON Model it is "ProductName"
            // Prepare data rows dynamically based on headers
            // var aRows = aData.map(function (row) {
            //     return aColumns.map(function (h) {
            //     return row[h];   // pick value by header name
            //     });
            // });


            // Collect column headers from the table
            var aColumns = oTable.getColumns().map(function (col) {
                return col.getHeader().getText();
            });

            // Here we are matching the Table Column Headers with JSON model Data
            var headerToProp = {
                "Product Name": "ProductName",
                "Unit Price": "UnitPrice",
                "Quantity per Unit": "QuantityPerUnit",
                "Units on Order": "UnitsOnOrder",
                "Units in Stock": "UnitsInStock"
            };

            var aRows = aData.map(function (row) {
                return aColumns.map(function (h) {
                return row[headerToProp[h]];   // pick value by header name
                });
            });
            // Combine headers + rows
            var aoa = [aColumns].concat(aRows);

            // Use SheetJS to create workbook
            var wb = XLSX.utils.book_new();
            var ws = XLSX.utils.aoa_to_sheet(aoa);
            XLSX.utils.book_append_sheet(wb, ws, "ProductData");

            // Trigger download
            XLSX.writeFile(wb, "ProductData.xlsx");
            },
    });
});


        // Download: function(){
        //     var oTable = this.byId("productsTable");                                       

        //     //    var aData = oModel.getProperty("/Products");         // get all rows and download all rows irrespective of selected items

        //     var aSelectedItems=oTable.getSelectedItems(); 
        //     if(aSelectedItems.length===0){
        //         MessageBox.warning("Select atleast one item from table")
        //         return;
        //     }
        //     var aData = aSelectedItems.map(function (item) {
        //     return item.getBindingContext("products").getObject();
        //     });

        //     // This commented code will not run because the column header names are different from JSON Model and Table
        //     // For Example in table it is "Product Name" but in JSON Model it is "ProductName"
        //     // Prepare data rows dynamically based on headers
        //     // var aRows = aData.map(function (row) {
        //     //     return aColumns.map(function (h) {
        //     //     return row[h];   // pick value by header name
        //     //     });
        //     // });


        //     // Collect column headers from the table
        //     var aColumns = oTable.getColumns().map(function (col) {
        //         return col.getHeader().getText();
        //     });

        //     // Here we are matching the Table Column Headers with JSON model Data
        //     var headerToProp = {
        //         "Product Name": "ProductName",
        //         "Unit Price": "UnitPrice",
        //         "Quantity per Unit": "QuantityPerUnit",
        //         "Units on Order": "UnitsOnOrder",
        //         "Units in Stock": "UnitsInStock"
        //     };

        //     var aRows = aData.map(function (row) {
        //         return aColumns.map(function (h) {
        //         return row[headerToProp[h]];   // pick value by header name
        //         });
        //     });
        //     // Combine headers + rows
        //     var aoa = [aColumns].concat(aRows);

        //     // Use SheetJS to create workbook
        //     var wb = XLSX.utils.book_new();
        //     var ws = XLSX.utils.aoa_to_sheet(aoa);
        //     XLSX.utils.book_append_sheet(wb, ws, "ProductData");

        //     // Trigger download
        //     XLSX.writeFile(wb, "ProductData.xlsx");
        //     },


       