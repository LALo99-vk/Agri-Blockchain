// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract AgriSupplyChain {
    address public owner;
    uint256 public productCounter;
    
    enum Role { None, Farmer, Manufacturer, Distributor, Retailer, Consumer, Admin }
    enum State { Created, ToManufacturer, ToDistributor, ToRetailer, Sold, Delivered }
    
    struct Stakeholder {
        address addr;
        string name;
        Role role;
    }
    
    struct Product {
        uint256 id;
        string name;
        address farmer;
        address manufacturer;
        address distributor;
        address retailer;
        address consumer;
        State state;
        uint256 createdAt;
    }
    
    mapping(address => Stakeholder) public stakeholders;
    mapping(uint256 => Product) public products;
    
    event StakeholderRegistered(address indexed addr, string name, Role role);
    event ProductCreated(uint256 indexed id, string name, address indexed farmer);
    event StateChanged(uint256 indexed id, State newState, address indexed by);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }
    
    modifier onlyRole(Role _role) {
        require(stakeholders[msg.sender].role == _role || msg.sender == owner, "Unauthorized role");
        _;
    }
    
    modifier productExists(uint256 _id) {
        require(_id > 0 && _id <= productCounter, "Product does not exist");
        _;
    }
    
    constructor() {
        owner = msg.sender;
        stakeholders[msg.sender] = Stakeholder(msg.sender, "Contract Owner", Role.Admin);
    }
    
    function registerStakeholder(address _addr, string memory _name, Role _role) 
        public onlyRole(Role.Admin) {
        require(_role != Role.None && _role != Role.Admin, "Invalid role");
        require(stakeholders[_addr].role == Role.None, "Stakeholder already registered");
        
        stakeholders[_addr] = Stakeholder(_addr, _name, _role);
        emit StakeholderRegistered(_addr, _name, _role);
    }
    
    function createProduct(string memory _name) public onlyRole(Role.Farmer) returns (uint256) {
        productCounter++;
        products[productCounter] = Product(
            productCounter,
            _name,
            msg.sender,
            address(0),
            address(0),
            address(0),
            address(0),
            State.Created,
            block.timestamp
        );
        
        emit ProductCreated(productCounter, _name, msg.sender);
        emit StateChanged(productCounter, State.Created, msg.sender);
        return productCounter;
    }
    
    function transferToManufacturer(uint256 _id, address _manufacturer) 
        public productExists(_id) {
        Product storage product = products[_id];
        require(msg.sender == product.farmer, "Only farmer can transfer to manufacturer");
        require(stakeholders[_manufacturer].role == Role.Manufacturer, "Invalid manufacturer");
        require(product.state == State.Created, "Invalid state for this operation");
        
        product.manufacturer = _manufacturer;
        product.state = State.ToManufacturer;
        
        emit StateChanged(_id, State.ToManufacturer, msg.sender);
    }
    
    function transferToDistributor(uint256 _id, address _distributor) 
        public productExists(_id) {
        Product storage product = products[_id];
        require(msg.sender == product.manufacturer, "Only manufacturer can transfer to distributor");
        require(stakeholders[_distributor].role == Role.Distributor, "Invalid distributor");
        require(product.state == State.ToManufacturer, "Invalid state for this operation");
        
        product.distributor = _distributor;
        product.state = State.ToDistributor;
        
        emit StateChanged(_id, State.ToDistributor, msg.sender);
    }
    
    function transferToRetailer(uint256 _id, address _retailer) 
        public productExists(_id) {
        Product storage product = products[_id];
        require(msg.sender == product.distributor, "Only distributor can transfer to retailer");
        require(stakeholders[_retailer].role == Role.Retailer, "Invalid retailer");
        require(product.state == State.ToDistributor, "Invalid state for this operation");
        
        product.retailer = _retailer;
        product.state = State.ToRetailer;
        
        emit StateChanged(_id, State.ToRetailer, msg.sender);
    }
    
    function sellToConsumer(uint256 _id, address _consumer) 
        public productExists(_id) {
        Product storage product = products[_id];
        require(msg.sender == product.retailer, "Only retailer can sell to consumer");
        require(stakeholders[_consumer].role == Role.Consumer, "Invalid consumer");
        require(product.state == State.ToRetailer, "Invalid state for this operation");
        
        product.consumer = _consumer;
        product.state = State.Sold;
        
        emit StateChanged(_id, State.Sold, msg.sender);
    }
    
    function confirmDelivery(uint256 _id) public productExists(_id) {
        Product storage product = products[_id];
        require(msg.sender == product.consumer, "Only consumer can confirm delivery");
        require(product.state == State.Sold, "Invalid state for this operation");
        
        product.state = State.Delivered;
        
        emit StateChanged(_id, State.Delivered, msg.sender);
    }
    
    function viewProduct(uint256 _id) public view productExists(_id) returns (Product memory) {
        return products[_id];
    }
    
    function myRole() public view returns (Role) {
        if (msg.sender == owner) return Role.Admin;
        return stakeholders[msg.sender].role;
    }
    
    function getProductsByState(State _state) public view returns (uint256[] memory) {
        uint256[] memory result = new uint256[](productCounter);
        uint256 counter = 0;
        
        for (uint256 i = 1; i <= productCounter; i++) {
            if (products[i].state == _state) {
                result[counter] = i;
                counter++;
            }
        }
        
        // Resize array
        uint256[] memory finalResult = new uint256[](counter);
        for (uint256 i = 0; i < counter; i++) {
            finalResult[i] = result[i];
        }
        
        return finalResult;
    }
    
    function getTotalProducts() public view returns (uint256) {
        return productCounter;
    }
    
    // Get products assigned to a specific manufacturer
    function getProductsByManufacturer(address _manufacturer) public view returns (uint256[] memory) {
        uint256[] memory result = new uint256[](productCounter);
        uint256 counter = 0;
        
        for (uint256 i = 1; i <= productCounter; i++) {
            if (products[i].manufacturer == _manufacturer && products[i].state >= State.ToManufacturer) {
                result[counter] = i;
                counter++;
            }
        }
        
        uint256[] memory finalResult = new uint256[](counter);
        for (uint256 i = 0; i < counter; i++) {
            finalResult[i] = result[i];
        }
        
        return finalResult;
    }
    
    // Get products assigned to a specific distributor
    function getProductsByDistributor(address _distributor) public view returns (uint256[] memory) {
        uint256[] memory result = new uint256[](productCounter);
        uint256 counter = 0;
        
        for (uint256 i = 1; i <= productCounter; i++) {
            if (products[i].distributor == _distributor && products[i].state >= State.ToDistributor) {
                result[counter] = i;
                counter++;
            }
        }
        
        uint256[] memory finalResult = new uint256[](counter);
        for (uint256 i = 0; i < counter; i++) {
            finalResult[i] = result[i];
        }
        
        return finalResult;
    }
    
    // Get products assigned to a specific retailer
    function getProductsByRetailer(address _retailer) public view returns (uint256[] memory) {
        uint256[] memory result = new uint256[](productCounter);
        uint256 counter = 0;
        
        for (uint256 i = 1; i <= productCounter; i++) {
            if (products[i].retailer == _retailer && products[i].state >= State.ToRetailer) {
                result[counter] = i;
                counter++;
            }
        }
        
        uint256[] memory finalResult = new uint256[](counter);
        for (uint256 i = 0; i < counter; i++) {
            finalResult[i] = result[i];
        }
        
        return finalResult;
    }
    
    // Get products assigned to a specific consumer
    function getProductsByConsumer(address _consumer) public view returns (uint256[] memory) {
        uint256[] memory result = new uint256[](productCounter);
        uint256 counter = 0;
        
        for (uint256 i = 1; i <= productCounter; i++) {
            if (products[i].consumer == _consumer && products[i].state >= State.Sold) {
                result[counter] = i;
                counter++;
            }
        }
        
        uint256[] memory finalResult = new uint256[](counter);
        for (uint256 i = 0; i < counter; i++) {
            finalResult[i] = result[i];
        }
        
        return finalResult;
    }
    
    // Get all products created by a specific farmer
    function getProductsByFarmer(address _farmer) public view returns (uint256[] memory) {
        uint256[] memory result = new uint256[](productCounter);
        uint256 counter = 0;
        
        for (uint256 i = 1; i <= productCounter; i++) {
            if (products[i].farmer == _farmer) {
                result[counter] = i;
                counter++;
            }
        }
        
        uint256[] memory finalResult = new uint256[](counter);
        for (uint256 i = 0; i < counter; i++) {
            finalResult[i] = result[i];
        }
        
        return finalResult;
    }
}