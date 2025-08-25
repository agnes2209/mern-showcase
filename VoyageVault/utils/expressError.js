class ExpressError extends Error {
  constructor( statusCode,message) {
    super();
    this.statusCode = statusCode;
    this.message=message; // Indicates that this error is operational and can be handled gracefully
  }
}

module.exports = ExpressError;