sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "project4/controller/formatStockClass",
   "sap/ui/model/json/JSONModel",
], (Controller,formatStockClass,JSONModel) => {
  "use strict";

  return Controller.extend("project4.controller.ProductDetails", {
     formatter:formatStockClass,
     
      onInit() {
          const oRouter = this.getOwnerComponent().getRouter().getRoute("View2").attachPatternMatched(this.onRouteMatched, this);      
         
          },
      onRouteMatched:function(oEvent){
        const ProductId=oEvent.getParameter("arguments").PId;
        console.log(ProductId)
        var oModel=this.getOwnerComponent().getModel("products");
        console.log(oModel)
        var allProducts= oModel.getProperty("/Products");
        const index = allProducts.findIndex(p => p.ProductID == ProductId);
        this.getView().bindElement("products>/Products/"+index);
        console.log(this.getView().bindElement("products>/Products/"+index))

        const oNorthwind = this.getView().getModel();   //  default model

        
        oNorthwind.read("/Products(" + ProductId + ")/Supplier", {
              success: function (oData) {

                  const oProductsModel = this.getOwnerComponent().getModel("products");

                  //  Store supplier data at root-level Supplier
                  oProductsModel.setProperty("/Supplier", oData);

                  console.log("Supplier stored:", oProductsModel.getProperty("/Supplier"));
              }.bind(this)
          });
        },
        // const aProducts = oModel.getProperty("/Products");
        // const product = aProducts.find(p => p.ProductID == ProductId);
        // // Bind the view to this product
        // this.getView().setModel(new sap.ui.model.json.JSONModel(product), "detail");
        navButton:function(){
          window.history.go(-1)
        },

        onPostComment: function () {
        const oProductsModel = this.getOwnerComponent().getModel("products");

        const sComment = this.byId("commentInput").getValue();
        if (!sComment) {
            sap.m.MessageToast.show("Please enter a comment");
            return;
        }

        //  Create comment object
        const oNewComment = {
            text: sComment,
            date: new Date().toLocaleString()
        };

        //  Get existing comments
        const aComments = oProductsModel.getProperty("/Comments") || [];
        console.log(aComments)
        //  Add new comment
        aComments.push(oNewComment);

        //  Update model
        oProductsModel.setProperty("/Comments", aComments);
       

        //  Clear input
        this.byId("commentInput").setValue("");
    }


      
  });
});