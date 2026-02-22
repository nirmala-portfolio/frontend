import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Heading,
  VStack,
  Card,
  CardBody,
  Text,
  HStack,
  Button,
} from "@chakra-ui/react";

function ProductList({
  products: providedProducts,
  refreshProducts,
  role,
  onEdit,
  auth,
}) {
  const [products, setProducts] = useState([]);

  const fetchProducts = useCallback(async () => {
    const res = await axios.get("http://localhost:5000/api/products", {
      headers: { Authorization: `Bearer ${auth?.token || ""}` },
    });
    setProducts(res.data);
  }, [auth?.token]);

  useEffect(() => {
    if (!providedProducts) {
      fetchProducts();
    }
  }, [providedProducts, fetchProducts]);

  const visibleProducts = providedProducts || products;

  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:5000/api/products/${id}`, {
      headers: { Authorization: `Bearer ${auth?.token || ""}` },
    });

    if (refreshProducts) {
      refreshProducts();
      return;
    }

    fetchProducts();
  };

  return (
    <Box mt={8}>
      <Heading size="md" mb={4}>
        Products
      </Heading>

      <VStack spacing={4} align="stretch">
        {visibleProducts.length === 0 && <Text>No products found.</Text>}

        {visibleProducts.map((product) => (
          <Card key={product._id}>
            <CardBody>
              <HStack justify="space-between" align="start">
                <Box>
                  <Text fontWeight="bold">{product.name}</Text>
                  <Text>Category: {product.category}</Text>
                  <Text>Price: ₹{product.price}</Text>
                  <Text>Stock: {product.stock}</Text>
                </Box>

                {role === "admin" && (
                  <HStack>
                    <Button size="sm" onClick={() => onEdit && onEdit(product)}>
                      Edit
                    </Button>
                    <Button
                      colorScheme="red"
                      size="sm"
                      onClick={() => handleDelete(product._id)}
                    >
                      Delete
                    </Button>
                  </HStack>
                )}
              </HStack>
            </CardBody>
          </Card>
        ))}
      </VStack>
    </Box>
  );
}

export default ProductList;
