require("@nomicfoundation/hardhat-toolbox");
require("@chainlink/env-enc").config();
require("@nomicfoundation/hardhat-verify");
require("./tasks")

const SEPOLIA_URL = process.env.SEPOLIA_URL;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const PRIVATE_KEY_1 = process.env.PRIVATE_KEY_1;
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY;
if (!ETHERSCAN_API_KEY) {
  console.warn("警告：未找到 ETHERSCAN_API_KEY，请检查 .env 文件");
}

module.exports = {
  solidity: "0.8.28",
  networks: {
    sepolia: {
      url: SEPOLIA_URL,
      accounts: [PRIVATE_KEY, PRIVATE_KEY_1],
      chainId: 11155111,
    }
  },
  etherscan: {
    apiKey: "3ZR9PXTNGJ1P4UF691I2X7ISBFRW25CDY5",
    customChains: [
      {
        network: "sepolia",
        chainId: 11155111,
        urls: {
          etherscan: "https://api-sepolia.etherscan.io/api",
        }
      }
    ]
  }
};
