import WebService from '../../util/webService';
import constant from '../../util/constant';
import { setLoader } from "./loaderActions";
import { getCart } from "./cartActions";
import { getLocalData } from '../../util/helper';

export const GET_WISHLIST = "GET_WISHLIST";
export const CLEAR_WISHLIST = "CLEAR_WISHLIST";

// Get wishlist
export const getWishlist = () => {
  return async dispatch => {
    try {
      let action = constant.ACTION.AUTH + constant.ACTION.CUSTOMER + constant.ACTION.WISHLISTS;
      let response = await WebService.get(action);
      dispatch({
        type: GET_WISHLIST,
        payload: response
      });
    } catch (error) {
      console.log('Wishlist fetch error: ' + error);
      dispatch({
        type: GET_WISHLIST,
        payload: {}
      });
    }
  }
}

// Save for later (move cart item to wishlist)
export const saveForLater = (sku, addToast, cartID, userData) => {
  return async dispatch => {
    dispatch(setLoader(true));
    try {
      let action = constant.ACTION.AUTH + constant.ACTION.CUSTOMER + constant.ACTION.WISHLIST + constant.ACTION.PRODUCT + sku;
      let response = await WebService.post(action, {});
      dispatch({
        type: GET_WISHLIST,
        payload: response
      });
      // Refresh cart since item was moved out
      dispatch(getCart(cartID, userData));
      dispatch(setLoader(false));
      if (addToast) {
        addToast("Saved for later", { appearance: "success", autoDismiss: true });
      }
    } catch (error) {
      dispatch(setLoader(false));
      if (addToast) {
        addToast("Could not save for later", { appearance: "error", autoDismiss: true });
      }
    }
  }
}

// Move from wishlist to cart
export const moveToCart = (sku, addToast, userData) => {
  return async dispatch => {
    dispatch(setLoader(true));
    try {
      let action = constant.ACTION.AUTH + constant.ACTION.CUSTOMER + constant.ACTION.CART + constant.ACTION.WISHLIST + sku;
      await WebService.post(action, {});
      // Refetch both wishlist and cart
      dispatch(getWishlist());
      dispatch(getCart(null, userData));
      dispatch(setLoader(false));
      if (addToast) {
        addToast("Moved to cart", { appearance: "success", autoDismiss: true });
      }
    } catch (error) {
      dispatch(setLoader(false));
      if (addToast) {
        addToast("Could not move to cart", { appearance: "error", autoDismiss: true });
      }
    }
  }
}

// Remove from wishlist
export const removeFromWishlist = (sku, addToast) => {
  return async dispatch => {
    dispatch(setLoader(true));
    try {
      let action = constant.ACTION.AUTH + constant.ACTION.CUSTOMER + constant.ACTION.WISHLIST + constant.ACTION.PRODUCT + sku;
      await WebService.delete(action);
      dispatch(getWishlist());
      dispatch(setLoader(false));
      if (addToast) {
        addToast("Removed from wishlist", { appearance: "success", autoDismiss: true });
      }
    } catch (error) {
      dispatch(setLoader(false));
    }
  }
}

// Add to wishlist directly (from product grid / product detail)
// Step 1: add product to cart, Step 2: move from cart to wishlist
export const addToWishlist = (sku, addToast, cartCode, defaultStore, userData) => {
  return async dispatch => {
    dispatch(setLoader(true));
    try {
      // Step 1: Add product to cart first
      let param = { "product": sku, "quantity": 1 };
      let cartResponse;
      if (cartCode) {
        let cartAction = constant.ACTION.CART + cartCode + '?store=' + (defaultStore || window._env_.APP_MERCHANT);
        cartResponse = await WebService.put(cartAction, param);
      } else {
        let cartAction = constant.ACTION.CART + '?store=' + (defaultStore || window._env_.APP_MERCHANT);
        cartResponse = await WebService.post(cartAction, param);
      }

      // Step 2: Link the cart to the customer via authenticated endpoint
      let updatedCartCode = (cartResponse && cartResponse.code) || cartCode;
      let lang = JSON.parse(getLocalData('redux_localstorage_simple')).multilanguage.currentLanguageCode;
      let linkAction = constant.ACTION.AUTH + constant.ACTION.CUSTOMER + constant.ACTION.CARTS + '?cart=' + updatedCartCode + '&lang=' + lang;
      await WebService.get(linkAction);

      // Step 3: Move from cart to wishlist
      let wishlistAction = constant.ACTION.AUTH + constant.ACTION.CUSTOMER + constant.ACTION.WISHLIST + constant.ACTION.PRODUCT + sku;
      await WebService.post(wishlistAction, {});
      
      // Step 4: Refresh wishlist to get updated count
      dispatch(getWishlist());

      // Step 5: Refresh cart (item was added then moved out, cart may have changed)
      if (updatedCartCode) {
        dispatch(getCart(updatedCartCode, userData));
      }

      dispatch(setLoader(false));
      if (addToast) {
        addToast("Added to wishlist", { appearance: "success", autoDismiss: true });
      }
    } catch (error) {
      dispatch(setLoader(false));
      if (addToast) {
        addToast("Could not add to wishlist", { appearance: "error", autoDismiss: true });
      }
    }
  }
}

// Clear wishlist (on logout)
export const clearWishlist = () => {
  return dispatch => {
    dispatch({ type: CLEAR_WISHLIST });
  }
}
