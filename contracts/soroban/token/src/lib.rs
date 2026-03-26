//! sUSDT Token Contract
//! 
//! A simple stablecoin token for SenteChain MiniApp.
//! Implements standard Soroban token interface with admin minting capability.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, token, Address, Env, String,
};
use soroban_token_sdk::TokenUtils;

/// Storage keys for contract data
#[derive(Clone)]
#[contracttype]
pub enum DataKey {
    Admin,
    TokenMetadata,
}

/// Token metadata structure
#[derive(Clone)]
#[contracttype]
pub struct TokenMetadata {
    pub name: String,
    pub symbol: String,
    pub decimals: u32,
}

#[contract]
pub struct SusdtToken;

#[contractimpl]
impl SusdtToken {
    /// Initialize the token contract
    /// 
    /// # Arguments
    /// * `admin` - Address that can mint tokens
    pub fn initialize(env: Env, admin: Address) {
        // Ensure not already initialized
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("Already initialized");
        }

        // Set admin
        env.storage().instance().set(&DataKey::Admin, &admin);

        // Set token metadata
        let metadata = TokenMetadata {
            name: String::from_str(&env, "SenteChain USD"),
            symbol: String::from_str(&env, "sUSDT"),
            decimals: 6,
        };
        env.storage().instance().set(&DataKey::TokenMetadata, &metadata);
    }

    /// Mint tokens to an address (admin only)
    /// 
    /// # Arguments
    /// * `to` - Recipient address
    /// * `amount` - Amount to mint (in smallest units)
    pub fn mint(env: Env, to: Address, amount: i128) {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        admin.require_auth();

        if amount <= 0 {
            panic!("Amount must be positive");
        }

        // Update balance using token utilities
        let mut balance: i128 = env
            .storage()
            .persistent()
            .get(&to)
            .unwrap_or(0);
        
        balance = balance.checked_add(amount).expect("Overflow");
        env.storage().persistent().set(&to, &balance);

        // Emit mint event
        TokenUtils::new(&env).events().mint(admin, to, amount);
    }

    /// Transfer tokens between addresses
    /// 
    /// # Arguments
    /// * `from` - Sender address
    /// * `to` - Recipient address
    /// * `amount` - Amount to transfer
    pub fn transfer(env: Env, from: Address, to: Address, amount: i128) {
        from.require_auth();

        if amount <= 0 {
            panic!("Amount must be positive");
        }

        // Deduct from sender
        let mut from_balance: i128 = env
            .storage()
            .persistent()
            .get(&from)
            .unwrap_or(0);
        
        if from_balance < amount {
            panic!("Insufficient balance");
        }
        
        from_balance = from_balance.checked_sub(amount).expect("Underflow");
        env.storage().persistent().set(&from, &from_balance);

        // Add to recipient
        let mut to_balance: i128 = env
            .storage()
            .persistent()
            .get(&to)
            .unwrap_or(0);
        
        to_balance = to_balance.checked_add(amount).expect("Overflow");
        env.storage().persistent().set(&to, &to_balance);

        // Emit transfer event
        TokenUtils::new(&env).events().transfer(from, to, amount);
    }

    /// Get token balance for an address
    pub fn balance(env: Env, id: Address) -> i128 {
        env.storage().persistent().get(&id).unwrap_or(0)
    }

    /// Get token name
    pub fn name(env: Env) -> String {
        let metadata: TokenMetadata = env
            .storage()
            .instance()
            .get(&DataKey::TokenMetadata)
            .unwrap();
        metadata.name
    }

    /// Get token symbol
    pub fn symbol(env: Env) -> String {
        let metadata: TokenMetadata = env
            .storage()
            .instance()
            .get(&DataKey::TokenMetadata)
            .unwrap();
        metadata.symbol
    }

    /// Get token decimals
    pub fn decimals(env: Env) -> u32 {
        let metadata: TokenMetadata = env
            .storage()
            .instance()
            .get(&DataKey::TokenMetadata)
            .unwrap();
        metadata.decimals
    }

    /// Get admin address
    pub fn admin(env: Env) -> Address {
        env.storage().instance().get(&DataKey::Admin).unwrap()
    }

    /// Set new admin (current admin only)
    pub fn set_admin(env: Env, new_admin: Address) {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        admin.require_auth();
        env.storage().instance().set(&DataKey::Admin, &new_admin);
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::testutils::Address as _;

    #[test]
    fn test_initialize() {
        let env = Env::default();
        let contract_id = env.register_contract(None, SusdtToken);
        let client = SusdtTokenClient::new(&env, &contract_id);
        
        let admin = Address::generate(&env);
        client.initialize(&admin);

        assert_eq!(client.name(), String::from_str(&env, "SenteChain USD"));
        assert_eq!(client.symbol(), String::from_str(&env, "sUSDT"));
        assert_eq!(client.decimals(), 6);
        assert_eq!(client.admin(), admin);
    }

    #[test]
    fn test_mint_and_transfer() {
        let env = Env::default();
        env.mock_all_auths();
        
        let contract_id = env.register_contract(None, SusdtToken);
        let client = SusdtTokenClient::new(&env, &contract_id);
        
        let admin = Address::generate(&env);
        let user1 = Address::generate(&env);
        let user2 = Address::generate(&env);

        client.initialize(&admin);
        
        // Mint to user1
        client.mint(&user1, &1000_000_000); // 1000 tokens
        assert_eq!(client.balance(&user1), 1000_000_000);

        // Transfer from user1 to user2
        client.transfer(&user1, &user2, &250_000_000); // 250 tokens
        assert_eq!(client.balance(&user1), 750_000_000);
        assert_eq!(client.balance(&user2), 250_000_000);
    }
}
