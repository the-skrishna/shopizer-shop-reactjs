import PropTypes from "prop-types";
import React, { Fragment, useEffect } from "react";
import { multilanguage } from "redux-multilanguage";
import { Link } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import MetaTags from "react-meta-tags";
import { BreadcrumbsItem } from "react-breadcrumbs-dynamic";
import { connect } from "react-redux";
import { getWishlist, moveToCart, removeFromWishlist } from "../../redux/actions/wishlistActions";
import { setLoader } from "../../redux/actions/loaderActions";
import Layout from "../../layouts/Layout";
import Breadcrumb from "../../wrappers/breadcrumb/Breadcrumb";

const Wishlist = ({
  location,
  wishlistItems,
  wishlistCount,
  userData,
  merchant,
  isLoading,
  getWishlist,
  moveToCart,
  removeFromWishlist,
  strings
}) => {
  const { addToast } = useToasts();
  const { pathname } = location;

  useEffect(() => {
    if (userData) {
      getWishlist();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const products = wishlistItems && wishlistItems.products ? wishlistItems.products : [];

  return (
    <Fragment>
      <MetaTags>
        <title>{merchant.name} | {strings["Wishlist"]}</title>
      </MetaTags>

      <BreadcrumbsItem to="/">{strings["Home"]}</BreadcrumbsItem>
      <BreadcrumbsItem to={process.env.PUBLIC_URL + pathname}>
        {strings["Wishlist"]}
      </BreadcrumbsItem>

      <Layout headerContainerClass="container-fluid"
        headerPaddingClass="header-padding-2"
        headerTop="visible">
        <Breadcrumb />
        <div className="cart-main-area pt-90 pb-100">
          <div className="container">
            {!userData ? (
              <div className="row">
                <div className="col-lg-12">
                  <div className="item-empty-area text-center">
                    <div className="item-empty-area__icon mb-30">
                      <i className="pe-7s-like"></i>
                    </div>
                    <div className="item-empty-area__text">
                      {strings["Please login to view your wishlist"]} <br />{" "}
                      <Link to="/login">
                        {strings["Login"]}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ) : products.length > 0 ? (
              <Fragment>
                <h3 className="cart-page-title">{strings["Your wishlist items"]}</h3>
                <div className="row">
                  <div className="col-12">
                    <div className="table-content table-responsive cart-table-content">
                      <table>
                        <thead>
                          <tr>
                            <th>{strings["Image"]}</th>
                            <th>{strings["Product Name"]}</th>
                            <th>{strings["Unit Price"]}</th>
                            <th>{strings["Action"]}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {products.map((item, key) => {
                            return (
                              <tr key={key}>
                                <td className="product-thumbnail">
                                  <Link to={"/product/" + item.description.friendlyUrl}>
                                    <img
                                      className="img-fluid"
                                      src={defaultImage(item)}
                                      alt=""
                                    />
                                  </Link>
                                </td>

                                <td className="product-name">
                                  <Link to={"/product/" + item.description.friendlyUrl}>
                                    {item.description.name}
                                  </Link>
                                </td>

                                <td className="product-price-cart">
                                  <span className="amount">
                                    {item.finalPrice}
                                  </span>
                                </td>

                                <td className="product-wishlist-cart">
                                  <button
                                    className="btn btn-primary btn-sm"
                                    onClick={() => moveToCart(item.sku, addToast, userData)}
                                    title={strings["Move to Cart"]}
                                  >
                                    {strings["Move to Cart"]}
                                  </button>
                                  {" "}
                                  <button
                                    className="btn btn-danger btn-sm"
                                    onClick={() => removeFromWishlist(item.sku, addToast)}
                                    title={strings["Remove"]}
                                  >
                                    <i className="fa fa-times"></i>
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <div className="row">
                  <div className="col-lg-12">
                    <div className="cart-shiping-update-wrapper">
                      <div className="cart-shiping-update">
                        <Link to="/">{strings["Continue Shopping"]}</Link>
                      </div>
                    </div>
                  </div>
                </div>
              </Fragment>
            ) : (
              !isLoading && <div className="row">
                <div className="col-lg-12">
                  <div className="item-empty-area text-center">
                    <div className="item-empty-area__icon mb-30">
                      <i className="pe-7s-like"></i>
                    </div>
                    <div className="item-empty-area__text">
                      {strings["No items found in wishlist"]} <br />{" "}
                      <Link to="/">
                        {strings["Shop now"]}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Layout>
    </Fragment>
  );
};

Wishlist.propTypes = {
  location: PropTypes.object,
  wishlistItems: PropTypes.object,
  wishlistCount: PropTypes.number,
  userData: PropTypes.string,
  merchant: PropTypes.object,
  isLoading: PropTypes.bool,
  getWishlist: PropTypes.func,
  moveToCart: PropTypes.func,
  removeFromWishlist: PropTypes.func
};

function defaultImage(product) {
  if (product.images && product.images.length > 0) {
    return product.images[0].imageUrl;
  } else if (product.image != null) {
    return product.imageUrl;
  } else {
    return null;
  }
}

const mapStateToProps = state => {
  return {
    wishlistItems: state.wishlistData.wishlistItems,
    wishlistCount: state.wishlistData.wishlistCount,
    userData: state.userData.userData,
    merchant: state.merchantData.merchant,
    isLoading: state.loading.isLoading
  };
};

const mapDispatchToProps = dispatch => {
  return {
    getWishlist: () => {
      dispatch(getWishlist());
    },
    moveToCart: (sku, addToast, userData) => {
      dispatch(moveToCart(sku, addToast, userData));
    },
    removeFromWishlist: (sku, addToast) => {
      dispatch(removeFromWishlist(sku, addToast));
    },
    setLoader: (value) => {
      dispatch(setLoader(value));
    }
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(multilanguage(Wishlist));
