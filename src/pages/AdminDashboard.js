import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Heading,
  Button,
  Text,
  VStack,
  Card,
  CardBody,
  HStack,
  Select,
  useToast,
} from "@chakra-ui/react";
import ProductForm from "../components/ProductForm";
import ProductList from "../components/ProductList";
import StaffManagement from "../components/StaffManagement";
import { getAuthHeaders } from "../utils/auth";

function AdminDashboard({ auth, setAuth }) {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [range, setRange] = useState("all");

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [editingId, setEditingId] = useState(null);

  const fetchUsers = useCallback(async () => {
    const res = await axios.get(
      "http://localhost:5000/api/users",
      getAuthHeaders(auth),
    );
    setUsers(res.data);
  }, [auth]);

  const fetchProducts = useCallback(async () => {
    const res = await axios.get(
      "http://localhost:5000/api/products",
      getAuthHeaders(auth),
    );
    setProducts(res.data);
  }, [auth]);

  const fetchLowStockProducts = useCallback(async () => {
    const res = await axios.get(
      "http://localhost:5000/api/products/low-stock?threshold=5",
      getAuthHeaders(auth),
    );
    setLowStockProducts(res.data);
  }, [auth]);

  useEffect(() => {
    fetchUsers();
    fetchProducts();
    fetchLowStockProducts();
  }, [fetchUsers, fetchProducts, fetchLowStockProducts]);

  const toggleStatus = async (id, currentStatus) => {
    try {
      await axios.patch(
        `http://localhost:5000/api/users/${id}/status`,
        { isActive: !currentStatus },
        getAuthHeaders(auth),
      );
      fetchUsers();
    } catch (error) {
      toast({
        title: "Unable to update status",
        description: error.response?.data?.message || "Please try again.",
        status: "error",
        duration: 2200,
        isClosable: true,
      });
    }
  };

  const resetProductForm = () => {
    setName("");
    setCategory("");
    setPrice("");
    setStock("");
    setEditingId(null);
  };

  const submitProduct = async () => {
    try {
      const payload = {
        name,
        category,
        price: Number(price),
        stock: Number(stock),
      };

      if (editingId) {
        await axios.put(
          `http://localhost:5000/api/products/${editingId}`,
          payload,
          getAuthHeaders(auth),
        );
      } else {
        await axios.post(
          "http://localhost:5000/api/products",
          payload,
          getAuthHeaders(auth),
        );
      }

      resetProductForm();
      fetchProducts();
      fetchLowStockProducts();
    } catch (error) {
      toast({
        title: "Unable to save product",
        description: error.response?.data?.message || "Please check values.",
        status: "error",
        duration: 2200,
        isClosable: true,
      });
    }
  };

  const startEditProduct = (product) => {
    setEditingId(product._id);
    setName(product.name);
    setCategory(product.category);
    setPrice(String(product.price));
    setStock(String(product.stock));
  };

  const exportSalesReport = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/sales/export?range=${range}`,
        {
          ...getAuthHeaders(auth),
          responseType: "blob",
        },
      );

      const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.setAttribute("download", `sales-report-${range}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast({
        title: "Unable to export report",
        description: error.response?.data?.message || "Please try again.",
        status: "error",
        duration: 2200,
        isClosable: true,
      });
    }
  };

  return (
    <Box maxW="800px" mx="auto" mt={10} mb={10}>
      <Heading mb={6}>Admin Dashboard</Heading>

      <Button mb={6} onClick={() => setAuth(null)}>
        Logout
      </Button>

      <ProductForm
        name={name}
        setName={setName}
        category={category}
        setCategory={setCategory}
        price={price}
        setPrice={setPrice}
        stock={stock}
        setStock={setStock}
        editingId={editingId}
        onSubmit={submitProduct}
        onCancelEdit={resetProductForm}
      />

      <ProductList
        products={products}
        refreshProducts={() => {
          fetchProducts();
          fetchLowStockProducts();
        }}
        role="admin"
        onEdit={startEditProduct}
        auth={auth}
      />

      <Box mt={10}>
        <Heading size="md" mb={3}>
          Low Stock Alerts (Stock ≤ 5)
        </Heading>
        {lowStockProducts.length === 0 ? (
          <Text>No low stock products.</Text>
        ) : (
          <VStack align="stretch" spacing={3}>
            {lowStockProducts.map((product) => (
              <Card key={product._id}>
                <CardBody>
                  <Text fontWeight="bold">{product.name}</Text>
                  <Text>Category: {product.category}</Text>
                  <Text>Current Stock: {product.stock}</Text>
                </CardBody>
              </Card>
            ))}
          </VStack>
        )}
      </Box>

      <Box mt={10}>
        <Heading size="md" mb={3}>
          Sales Reports
        </Heading>
        <HStack>
          <Select
            maxW="220px"
            value={range}
            onChange={(e) => setRange(e.target.value)}
          >
            <option value="all">All</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </Select>
          <Button colorScheme="green" onClick={exportSalesReport}>
            Export CSV
          </Button>
        </HStack>
      </Box>

      <StaffManagement
        users={users}
        toggleStatus={toggleStatus}
        refreshUsers={fetchUsers}
        auth={auth}
      />
    </Box>
  );
}

export default AdminDashboard;
