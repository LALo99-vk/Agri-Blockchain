import { useState, useEffect } from 'react';
import { contractService } from '../utils/contract';
import { Product, Role } from '../types';
import toast from 'react-hot-toast';

export function useContract() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const executeTransaction = async (
    operation: () => Promise<string>,
    successMessage: string = 'Transaction successful!'
  ) => {
    try {
      setLoading(true);
      setError(null);
      const txHash = await operation();
      toast.success(`${successMessage} TX: ${txHash.slice(0, 10)}...`);
      return txHash;
    } catch (err: any) {
      const errorMessage = err.message || 'Transaction failed';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createProduct = (name: string) =>
    executeTransaction(
      () => contractService.createProduct(name),
      'Product created successfully!'
    );

  const transferToManufacturer = (id: number, manufacturer: string) =>
    executeTransaction(
      () => contractService.transferToManufacturer(id, manufacturer),
      'Product transferred to manufacturer!'
    );

  const transferToDistributor = (id: number, distributor: string) =>
    executeTransaction(
      () => contractService.transferToDistributor(id, distributor),
      'Product transferred to distributor!'
    );

  const transferToRetailer = (id: number, retailer: string) =>
    executeTransaction(
      () => contractService.transferToRetailer(id, retailer),
      'Product transferred to retailer!'
    );

  const sellToConsumer = (id: number, consumer: string) =>
    executeTransaction(
      () => contractService.sellToConsumer(id, consumer),
      'Product sold to consumer!'
    );

  const confirmDelivery = (id: number) =>
    executeTransaction(
      () => contractService.confirmDelivery(id),
      'Delivery confirmed!'
    );

  const registerStakeholder = (address: string, name: string, role: Role) =>
    executeTransaction(
      () => contractService.registerStakeholder(address, name, role),
      'Stakeholder registered successfully!'
    );

  return {
    loading,
    error,
    createProduct,
    transferToManufacturer,
    transferToDistributor,
    transferToRetailer,
    sellToConsumer,
    confirmDelivery,
    registerStakeholder
  };
}

export function useProduct(id: number | null) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id === null) return;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        const productData = await contractService.getProduct(id);
        setProduct(productData);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch product');
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  return { product, loading, error };
}