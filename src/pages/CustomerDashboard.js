import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Box,
  Heading,
  VStack,
  Card,
  CardBody,
  Text,
  Button,
  HStack,
  Input,
  useToast,
} from "@chakra-ui/react";
import { getAuthHeaders } from "../utils/auth";

function CustomerDashboard({ auth, setAuth }) {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  const fetchProducts = useCallback(async () => {
    const res = await axios.get(
      "http://localhost:5000/api/products",
      getAuthHeaders(auth),
    );
    setProducts(res.data);
  }, [auth]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product._id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          price: product.price,
          maxStock: product.stock,
          quantity: 1,
        },
      ];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const updateCartQty = (productId, nextQty) => {
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.max(1, Math.min(item.maxStock, nextQty)) }
          : item,
      ),
    );
  };

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );

  const placeOrder = async () => {
    try {
      for (const item of cart) {
        await axios.post(
          "http://localhost:5000/api/sales",
          {
            productId: item.productId,
            quantity: Number(item.quantity),
            customerName: auth?.user?.name,
          },
          getAuthHeaders(auth),
        );
      }

      setCart([]);
      await fetchProducts();

      toast({
        title: "Order placed successfully",
        description: "Sales confirmation saved in system.",
        status: "success",
        duration: 2200,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: "Order failed",
        description: error.response?.data?.message || "Please try again.",
        status: "error",
        duration: 2200,
        isClosable: true,
      });
    }
  };

  return (
    <Box p={8} maxW="900px" mx="auto">
      <Heading mb={6}>Customer Dashboard</Heading>

      <Button mb={6} onClick={() => setAuth(null)}>
        Logout
      </Button>

      <Heading size="md" mb={4}>
        Product Catalog
      </Heading>
      <VStack spacing={4} align="stretch">
        {products.map((product) => (
          <Card key={product._id}>
            <CardBody>
              <HStack justify="space-between" align="start">
                <Box>
                  <Text fontWeight="bold">{product.name}</Text>
                  <Text>Category: {product.category}</Text>
                  <Text>Price: ₹{product.price}</Text>
                  <Text>Stock: {product.stock}</Text>
                </Box>
                <Button
                  colorScheme="blue"
                  onClick={() => addToCart(product)}
                  isDisabled={product.stock <= 0}
                >
                  Add To Cart
                </Button>
              </HStack>
            </CardBody>
          </Card>
        ))}
      </VStack>

      <Box mt={10}>
        <Heading size="md" mb={4}>
          Cart
        </Heading>
        <VStack align="stretch" spacing={3}>
          {cart.length === 0 && <Text>Your cart is empty.</Text>}
          {cart.map((item) => (
            <Card key={item.productId}>
              <CardBody>
                <HStack justify="space-between">
                  <Box>
                    <Text fontWeight="bold">{item.name}</Text>
                    <Text>Unit Price: ₹{item.price}</Text>
                  </Box>
                  <HStack>
                    <Input
                      w="90px"
                      type="number"
                      min={1}
                      max={item.maxStock}
                      value={item.quantity}
                      onChange={(e) =>
                        updateCartQty(item.productId, Number(e.target.value))
                      }
                    />
                    <Button
                      colorScheme="red"
                      variant="outline"
                      onClick={() => removeFromCart(item.productId)}
                    >
                      Remove
                    </Button>
                  </HStack>
                </HStack>
              </CardBody>
            </Card>
          ))}
        </VStack>

        {cart.length > 0 && (
          <Box mt={4}>
            <Text fontWeight="bold" mb={2}>
              Total: ₹{cartTotal}
            </Text>
            <Button colorScheme="green" onClick={placeOrder}>
              Place Order
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default CustomerDashboard;
