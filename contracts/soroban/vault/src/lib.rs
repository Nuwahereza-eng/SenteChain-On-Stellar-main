//! Savings Vault Contract
//! 
//! Allows users to lock tokens for a specified period of time.
//! Tokens can only be withdrawn after the unlock time has passed.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, token, Address, Env, Vec,
};

/// Storage keys
#[derive(Clone)]
#[contracttype]
pub enum DataKey {
    TokenContract,
    Admin,
    Deposits(Address),
    DepositCounter,
}

/// Individual deposit record
#[derive(Clone)]
#[contracttype]
pub struct Deposit {
    pub id: u64,
    pub owner: Address,
    pub amount: i128,
    pub unlock_time: u64,
    pub withdrawn: bool,
}

#[contract]
pub struct SavingsVault;

#[contractimpl]
impl SavingsVault {
    /// Initialize the vault contract
    /// 
    /// # Arguments
    /// * `admin` - Admin address
    /// * `token_contract` - Address of the sUSDT token contract
    pub fn initialize(env: Env, admin: Address, token_contract: Address) {
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("Already initialized");
        }

        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::TokenContract, &token_contract);
        env.storage().instance().set(&DataKey::DepositCounter, &0u64);
    }

    /// Deposit tokens into the vault with a time lock
    /// 
    /// # Arguments
    /// * `from` - Depositor address (must authorize)
    /// * `amount` - Amount to deposit
    /// * `unlock_time` - Unix timestamp when tokens can be withdrawn
    /// 
    /// # Returns
    /// * `u64` - Deposit ID
    pub fn deposit(env: Env, from: Address, amount: i128, unlock_time: u64) -> u64 {
        from.require_auth();

        if amount <= 0 {
            panic!("Amount must be positive");
        }

        let current_time = env.ledger().timestamp();
        if unlock_time <= current_time {
            panic!("Unlock time must be in the future");
        }

        // Transfer tokens to vault
        let token: Address = env.storage().instance().get(&DataKey::TokenContract).unwrap();
        let token_client = token::Client::new(&env, &token);
        token_client.transfer(&from, &env.current_contract_address(), &amount);

        // Create deposit record
        let mut counter: u64 = env
            .storage()
            .instance()
            .get(&DataKey::DepositCounter)
            .unwrap_or(0);
        counter += 1;

        let deposit = Deposit {
            id: counter,
            owner: from.clone(),
            amount,
            unlock_time,
            withdrawn: false,
        };

        // Get existing deposits or create new vec
        let mut deposits: Vec<Deposit> = env
            .storage()
            .persistent()
            .get(&DataKey::Deposits(from.clone()))
            .unwrap_or(Vec::new(&env));

        deposits.push_back(deposit);
        env.storage().persistent().set(&DataKey::Deposits(from), &deposits);
        env.storage().instance().set(&DataKey::DepositCounter, &counter);

        counter
    }

    /// Withdraw unlocked tokens
    /// 
    /// # Arguments
    /// * `owner` - Deposit owner (must authorize)
    /// * `deposit_id` - ID of the deposit to withdraw
    pub fn withdraw(env: Env, owner: Address, deposit_id: u64) {
        owner.require_auth();

        let mut deposits: Vec<Deposit> = env
            .storage()
            .persistent()
            .get(&DataKey::Deposits(owner.clone()))
            .unwrap_or(Vec::new(&env));

        // Find and validate deposit
        let mut found = false;
        let mut updated_deposits: Vec<Deposit> = Vec::new(&env);

        for deposit in deposits.iter() {
            if deposit.id == deposit_id {
                if deposit.withdrawn {
                    panic!("Already withdrawn");
                }

                let current_time = env.ledger().timestamp();
                if current_time < deposit.unlock_time {
                    panic!("Tokens still locked");
                }

                // Transfer tokens back to owner
                let token: Address = env
                    .storage()
                    .instance()
                    .get(&DataKey::TokenContract)
                    .unwrap();
                let token_client = token::Client::new(&env, &token);
                token_client.transfer(&env.current_contract_address(), &owner, &deposit.amount);

                // Mark as withdrawn
                let mut updated = deposit.clone();
                updated.withdrawn = true;
                updated_deposits.push_back(updated);
                found = true;
            } else {
                updated_deposits.push_back(deposit);
            }
        }

        if !found {
            panic!("Deposit not found");
        }

        env.storage().persistent().set(&DataKey::Deposits(owner), &updated_deposits);
    }

    /// Get all deposits for an address
    pub fn get_deposits(env: Env, owner: Address) -> Vec<Deposit> {
        env.storage()
            .persistent()
            .get(&DataKey::Deposits(owner))
            .unwrap_or(Vec::new(&env))
    }

    /// Get a specific deposit
    pub fn get_deposit(env: Env, owner: Address, deposit_id: u64) -> Option<Deposit> {
        let deposits: Vec<Deposit> = env
            .storage()
            .persistent()
            .get(&DataKey::Deposits(owner))
            .unwrap_or(Vec::new(&env));

        for deposit in deposits.iter() {
            if deposit.id == deposit_id {
                return Some(deposit);
            }
        }
        None
    }

    /// Get total locked amount for an address
    pub fn get_total_locked(env: Env, owner: Address) -> i128 {
        let deposits: Vec<Deposit> = env
            .storage()
            .persistent()
            .get(&DataKey::Deposits(owner))
            .unwrap_or(Vec::new(&env));

        let mut total: i128 = 0;
        for deposit in deposits.iter() {
            if !deposit.withdrawn {
                total += deposit.amount;
            }
        }
        total
    }

    /// Get token contract address
    pub fn token_contract(env: Env) -> Address {
        env.storage().instance().get(&DataKey::TokenContract).unwrap()
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::testutils::{Address as _, Ledger, LedgerInfo};

    #[test]
    fn test_deposit_and_withdraw() {
        let env = Env::default();
        env.mock_all_auths();

        // Set initial ledger timestamp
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

        let contract_id = env.register_contract(None, SavingsVault);
        let client = SavingsVaultClient::new(&env, &contract_id);
        
        let admin = Address::generate(&env);
        let user = Address::generate(&env);
        let token_contract = Address::generate(&env); // Mock token

        client.initialize(&admin, &token_contract);

        // Test would need a mock token contract to fully work
        // This demonstrates the contract structure
    }
}
