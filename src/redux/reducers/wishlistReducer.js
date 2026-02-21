import {
  GET_WISHLIST,
  CLEAR_WISHLIST
} from "../actions/wishlistActions";

const initState = {
  wishlistItems: {},
  wishlistCount: 0
};

const wishlistReducer = (state = initState, action) => {
  if (action.type === GET_WISHLIST) {
    const payload = action.payload;
    return {
      ...state,
      wishlistItems: payload && payload.products ? payload : {},
      wishlistCount: payload && payload.products ? payload.products.length : 0
    };
  }

  if (action.type === CLEAR_WISHLIST) {
    return {
      ...state,
      wishlistItems: {},
      wishlistCount: 0
    };
  }

  return state;
};

export default wishlistReducer;
