import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Heading,
  Button,
  Select,
  Input,
  VStack,
  HStack,
  Text,
  Card,
  CardBody,
  useToast,
} from "@chakra-ui/react";
import { getAuthHeaders } from "../utils/auth";

function StaffDashboard({ auth, setAuth }) {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [range, setRange] = useState("all");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState("");

  const fetchProducts = useCallback(async () => {
    const res = await axios.get(
      "http://localhost:5000/api/products",
      getAuthHeaders(auth),
    );
    setProducts(res.data);
  }, [auth]);

  const fetchSales = useCallback(async (nextRange = range) => {
    const res = await axios.get(
      `http://localhost:5000/api/sales?range=${nextRange}`,
      getAuthHeaders(auth),
    );
    setSales(res.data);
  }, [auth, range]);

  useEffect(() => {
    fetchProducts();
    fetchSales("all");
  }, [fetchProducts, fetchSales]);

  const processSale = async () => {
    try {
      if (!selectedProductId) {
        return;
      }

      await axios.post(
        "http://localhost:5000/api/sales",
        {
          productId: selectedProductId,
          quantity: Number(quantity),
          customerName,
        },
        getAuthHeaders(auth),
      );

      setQuantity(1);
      setCustomerName("");

      toast({
        title: "Sale processed",
        status: "success",
        duration: 1800,
        isClosable: true,
      });

      fetchProducts();
      fetchSales();
    } catch (error) {
      toast({
        title: "Sale failed",
        description: error.response?.data?.message || "Please check stock.",
        status: "error",
        duration: 2200,
        isClosable: true,
      });
    }
  };

  const exportSales = async () => {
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
      link.setAttribute("download", `sales-history-${range}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast({
        title: "Unable to export CSV",
        description: error.response?.data?.message || "Please try again.",
        status: "error",
        duration: 2200,
        isClosable: true,
      });
    }
  };

  return (
    <Box p={8} maxW="900px" mx="auto">
      <Heading mb={6}>Staff Dashboard</Heading>

      <Button mb={6} onClick={() => setAuth(null)}>
        Logout
      </Button>

      <Box mb={10}>
        <Heading size="md" mb={4}>
          Process Sale
        </Heading>
        <VStack align="stretch" spacing={3}>
          <Select
            placeholder="Select product"
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
          >
            {products.map((product) => (
              <option key={product._id} value={product._id}>
                {product.name} (Stock: {product.stock})
              </option>
            ))}
          </Select>
          <Input
            placeholder="Customer name (optional)"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
          <Input
            type="number"
            min={1}
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
          <Button colorScheme="blue" onClick={processSale}>
            Submit Sale
          </Button>
        </VStack>
      </Box>

      <Box>
        <HStack justify="space-between" mb={3} align="center" flexWrap="wrap" spacing={3}>
          <Heading size="md">Sales History</Heading>
          <HStack spacing={3} w={{ base: "100%", md: "auto" }} justify={{ base: "flex-start", md: "flex-end" }}>
            <Select
              w={{ base: "170px", md: "200px" }}
              value={range}
              onChange={(e) => {
                const nextRange = e.target.value;
                setRange(nextRange);
                fetchSales(nextRange);
              }}
            >
              <option value="all">All</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </Select>
            <Button
              colorScheme="green"
              minW="136px"
              px={6}
              onClick={exportSales}
            >
              Download CSV
            </Button>
          </HStack>
        </HStack>

        <VStack align="stretch" spacing={3}>
          {sales.length === 0 && <Text>No sales found.</Text>}
          {sales.map((sale) => (
            <Card key={sale._id}>
              <CardBody>
                <Text fontWeight="bold">{sale.product?.name || "Deleted product"}</Text>
                <Text>Quantity: {sale.quantity}</Text>
                <Text>Total: ₹{sale.totalPrice}</Text>
                <Text>Customer: {sale.customerName || "N/A"}</Text>
                <Text>Processed by: {sale.soldBy?.name || "N/A"}</Text>
                <Text>{new Date(sale.createdAt).toLocaleString()}</Text>
              </CardBody>
            </Card>
          ))}
        </VStack>
      </Box>
    </Box>
  );
}

export default StaffDashboard;
