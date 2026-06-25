import ReactGA from "react-ga4";

export const initializeAnalytics = () => {
  ReactGA.initialize("G-53TWNMTW7G");
};

export const trackPageView = (path) => {
  ReactGA.send({
    hitType: "pageview",
    page: path,
  });
};