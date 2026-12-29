// log
import store from "../store";
import { callContract } from "../../wallet/contract";

const fetchDataRequest = () => {
  return {
    type: "CHECK_DATA_REQUEST",
  };
};

const fetchDataSuccess = (payload) => {
  return {
    type: "CHECK_DATA_SUCCESS",
    payload: payload,
  };
};

const fetchDataFailed = (payload) => {
  return {
    type: "CHECK_DATA_FAILED",
    payload: payload,
  };
};

export const fetchData = (account) => {
  const MarketPlaceAddress = "0x8e509Ce888766305a9065CEC31F5f57446F4194B";
  return async (dispatch) => {
    dispatch(fetchDataRequest());
    try {
      let getJTokenBalance = await callContract(
        store.getState().blockchain.JTOKEN,
        "balanceOf",
        account
      );
      let getPlayerNFT = await callContract(
        store.getState().blockchain.RANDOMNFT,
        "getAllTokensForUser",
        account
      );
      let getSellingNFT = await callContract(
        store.getState().blockchain.MARKETPLACE,
        "fetchSellingItems",
        account
      );
      let checkApprove = await callContract(
        store.getState().blockchain.RANDOMNFT,
        "isApprovedForAll",
        account,
        MarketPlaceAddress
      );
      let retrieveMarketplace = await callContract(
        store.getState().blockchain.MARKETPLACE,
        "fetchMarketItems"
      );
      let approveMarketplace = await callContract(
        store.getState().blockchain.JTOKEN,
        "allowance",
        account,
        MarketPlaceAddress
      );
      let balance = await callContract(
        store.getState().blockchain.JTOKEN,
        "balanceOf",
        account
      );

      await dispatch(
        fetchDataSuccess({
          getJTokenBalance,
          getPlayerNFT,
          getSellingNFT,
          checkApprove,
          retrieveMarketplace,
          approveMarketplace,
          balance,
        })
      );
    } catch (err) {
      console.log(err);
      await dispatch(fetchDataFailed("Could not load data from contract."));
    }
  };
};
