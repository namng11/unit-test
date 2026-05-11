module.exports = new Proxy({}, {
  get: (target, prop) => {
    if (prop === '__esModule') return true;
    // Bất kể nó đòi gọi hàm gì, ta cũng trả về một hàm rỗng để nó không bị crash
    return () => ({}); 
  }
});