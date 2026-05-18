
export const prepareNTCJoinPayload = (offerList: any) => {
  if (!offerList) {
    return undefined;
  }
  const _offerList: any = {}
  _offerList.discountOfferDetails = (offerList?.discountOfferDetails || [])[0] || {}
  _offerList.orderType = offerList.orderType
  _offerList.journeyOfferDetails = offerList.journeyOfferDetails
  return _offerList
};