// leading comment
const A = 1;

function alpha(x) {
  if (x > 0) {
    return x;
  }
  return 0;
}

const beta = (y) => {
  return y * 2;
};

function gamma() {
  return alpha(beta(A));
}
