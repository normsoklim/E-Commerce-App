export const environment = {
  production: true,
  apiUrl: 'https://e-commerce-app-api-esv8.onrender.com',
  appName: 'E-Commerce App',
  version: '1.0.0',
  enableDebug: false,
  socialAuthProviders: {
    google: {
      clientId: 'your-google-client-id',
      redirectUri: 'https://your-ecommerce-domain.com/auth/google/callback'
    },
    facebook: {
      clientId: 'your-facebook-app-id',
      redirectUri: 'https://your-ecommerce-domain.com/auth/facebook/callback'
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