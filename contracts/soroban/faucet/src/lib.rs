//! Faucet Contract
//! 
//! Distributes test tokens to users once every 24 hours.
//! Each claim distributes 100 sUSDT tokens.

#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, token, Address, Env};

/// Storage keys
#[derive(Clone)]
#[contracttype]
pub enum DataKey {
    Admin,
    TokenContract,
    ClaimAmount,
    CooldownSeconds,
    LastClaim(Address),
}

/// Claim record
#[derive(Clone)]
#[contracttype]
pub struct ClaimRecord {
    pub timestamp: u64,
    pub amount: i128,
}

/// 24 hours in seconds
const DEFAULT_COOLDOWN: u64 = 24 * 60 * 60;

/// 100 tokens with 6 decimals
const DEFAULT_CLAIM_AMOUNT: i128 = 100_000_000;

#[contract]
pub struct Faucet;

#[contractimpl]
impl Faucet {
    /// Initialize the faucet contract
    /// 
    /// # Arguments
    /// * `admin` - Admin address (can fund the faucet)
    /// * `token_contract` - Address of the sUSDT token contract
    pub fn initialize(env: Env, admin: Address, token_contract: Address) {
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("Already initialized");
        }

        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::TokenContract, &token_contract);
        env.storage().instance().set(&DataKey::ClaimAmount, &DEFAULT_CLAIM_AMOUNT);
        env.storage().instance().set(&DataKey::CooldownSeconds, &DEFAULT_COOLDOWN);
    }

    /// Claim tokens from the faucet
    /// 
    /// Can only claim once every 24 hours per address.
    /// 
    /// # Arguments
    /// * `claimer` - Address claiming tokens (must authorize)
    /// 
    /// # Returns
    /// * `i128` - Amount claimed
    pub fn claim(env: Env, claimer: Address) -> i128 {
        claimer.require_auth();

        let current_time = env.ledger().timestamp();
        let cooldown: u64 = env
            .storage()
            .instance()
            .get(&DataKey::CooldownSeconds)
            .unwrap();

        // Check cooldown
        if let Some(last_claim) = env
            .storage()
            .persistent()
            .get::<DataKey, ClaimRecord>(&DataKey::LastClaim(claimer.clone()))
        {
            let time_since_claim = current_time.saturating_sub(last_claim.timestamp);
            if time_since_claim < cooldown {
                let remaining = cooldown - time_since_claim;
                panic!("Cannot claim yet. {} seconds remaining", remaining);
            }
        }

        // Get claim amount
        let claim_amount: i128 = env
            .storage()
            .instance()
            .get(&DataKey::ClaimAmount)
            .unwrap();

        // Transfer tokens to claimer
        let token: Address = env
            .storage()
            .instance()
            .get(&DataKey::TokenContract)
            .unwrap();
        let token_client = token::Client::new(&env, &token);
        token_client.transfer(&env.current_contract_address(), &claimer, &claim_amount);

        // Record claim
        let record = ClaimRecord {
            timestamp: current_time,
            amount: claim_amount,
        };
        env.storage()
            .persistent()
            .set(&DataKey::LastClaim(claimer), &record);

        claim_amount
    }

    /// Check if an address can claim
    /// 
    /// # Returns
    /// * `bool` - True if can claim, false otherwise
    pub fn can_claim(env: Env, claimer: Address) -> bool {
        let current_time = env.ledger().timestamp();
        let cooldown: u64 = env
            .storage()
            .instance()
            .get(&DataKey::CooldownSeconds)
            .unwrap();

        if let Some(last_claim) = env
            .storage()
            .persistent()
            .get::<DataKey, ClaimRecord>(&DataKey::LastClaim(claimer))
        {
            let time_since_claim = current_time.saturating_sub(last_claim.timestamp);
            return time_since_claim >= cooldown;
        }

        true
    }

    /// Get time until next claim
    /// 
    /// # Returns
    /// * `u64` - Seconds until can claim (0 if can claim now)
    pub fn time_until_claim(env: Env, claimer: Address) -> u64 {
        let current_time = env.ledger().timestamp();
        let cooldown: u64 = env
            .storage()
            .instance()
            .get(&DataKey::CooldownSeconds)
            .unwrap();

        if let Some(last_claim) = env
            .storage()
            .persistent()
            .get::<DataKey, ClaimRecord>(&DataKey::LastClaim(claimer))
        {
            let time_since_claim = current_time.saturating_sub(last_claim.timestamp);
            if time_since_claim < cooldown {
                return cooldown - time_since_claim;
            }
        }

        0
    }

    /// Get last claim record for an address
    pub fn get_last_claim(env: Env, claimer: Address) -> Option<ClaimRecord> {
        env.storage()
            .persistent()
            .get(&DataKey::LastClaim(claimer))
    }

    /// Get claim amount
    pub fn claim_amount(env: Env) -> i128 {
        env.storage()
            .instance()
            .get(&DataKey::ClaimAmount)
            .unwrap()
    }

    /// Get cooldown period
    pub fn cooldown_seconds(env: Env) -> u64 {
        env.storage()
            .instance()
            .get(&DataKey::CooldownSeconds)
            .unwrap()
    }

    /// Set claim amount (admin only)
    pub fn set_claim_amount(env: Env, amount: i128) {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        admin.require_auth();
        
        if amount <= 0 {
            panic!("Amount must be positive");
        }
        
        env.storage().instance().set(&DataKey::ClaimAmount, &amount);
    }

    /// Set cooldown period (admin only)
    pub fn set_cooldown(env: Env, seconds: u64) {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        admin.require_auth();
        
        if seconds == 0 {
            panic!("Cooldown must be positive");
        }
        
        env.storage().instance().set(&DataKey::CooldownSeconds, &seconds);
    }

    /// Get faucet balance
    pub fn balance(env: Env) -> i128 {
        let token: Address = env
            .storage()
            .instance()
            .get(&DataKey::TokenContract)
            .unwrap();
        let token_client = token::Client::new(&env, &token);
        token_client.balance(&env.current_contract_address())
    }

    /// Get token contract address
    pub fn token_contract(env: Env) -> Address {
        env.storage().instance().get(&DataKey::TokenContract).unwrap()
    }

    /// Get admin address
    pub fn admin(env: Env) -> Address {
        env.storage().instance().get(&DataKey::Admin).unwrap()
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::testutils::{Address as _, Ledger, LedgerInfo};

    #[test]
    fn test_can_claim_initial() {
        let env = Env::default();
        env.mock_all_auths();

        env.ledger().set(LedgerInfo {
            timestamp: 1000,
            protocol_version: 20,
            sequence_number: 100,
            network_id: Default::default(),
            base_reserve: 10,
            min_temp_entry_ttl: 10,
            min_persistent_entry_ttl: 10,
            max_entry_ttl: 3110400,
        });

        let contract_id = env.register_contract(None, Faucet);
        let client = FaucetClient::new(&env, &contract_id);
        
        let admin = Address::generate(&env);
        let user = Address::generate(&env);
        let token_contract = Address::generate(&env);

        client.initialize(&admin, &token_contract);

        // New user should be able to claim
        assert!(client.can_claim(&user));
        assert_eq!(client.time_until_claim(&user), 0);
        assert_eq!(client.claim_amount(), 100_000_000);
        assert_eq!(client.cooldown_seconds(), 86400);
    }
}
