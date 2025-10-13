export const environment = {
  production: false,
  apiUrl: 'https://e-commerce-app-api-esv8.onrender.com/api',
  appName: 'E-Commerce App',
  version: '1.0.0',
  enableDebug: true,
  socialAuthProviders: {
    google: {
      clientId: 'your-google-client-id',
      redirectUri: 'http://localhost:4200/auth/google/callback'
    },
    facebook: {
      clientId: 'your-facebook-app-id',
      redirectUri: 'http://localhost:4200/auth/facebook/callback'
    }
  },
  paymentGateway: {
    publicKey: 'pk_test_51S0GuSDRDtEyFTg1paT0NOT8Oo7pE5nDOCvSjzlnqIXM3JxkPSpBdHzyuOVGqeE99mxpLyCQIxxhcWAEUeRU6MbF00JusIDDMY',
    currency: 'USD'
  },
  storageKeys: {
    currentUser: 'currentUser',
    jwtToken: 'jwtToken',
    cart: 'shoppingCart'
  }
};