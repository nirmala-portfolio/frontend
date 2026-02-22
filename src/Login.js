import React, { useState } from "react";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Heading,
  Input,
  VStack,
  Text,
  useToast,
  Card,
  CardBody,
} from "@chakra-ui/react";
import axios from "axios";

function Login({ setToken, setShowRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const toast = useToast();

  const handleLogin = async () => {
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      const authData = {
        token: res.data.token,
        user: res.data.user,
      };

      setToken(authData);

      toast({
        title: "Login Successful",
        status: "success",
        duration: 2000,
        isClosable: true,
      });
    } catch (err) {
      toast({
        title: "Login Failed",
        description: "Invalid credentials",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <Box
      minH="100vh"
      bg="gray.50"
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <Card w="400px" shadow="xl" borderRadius="xl">
        <CardBody>
          <VStack spacing={6}>
            <Heading size="lg">Inventory System</Heading>

            <Text fontSize="sm" color="gray.500">
              Please login to continue
            </Text>

            <FormControl>
              <FormLabel>Email</FormLabel>
              <Input
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormControl>

            <FormControl>
              <FormLabel>Password</FormLabel>
              <Input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </FormControl>

            <Button
              colorScheme="blue"
              size="lg"
              width="full"
              onClick={handleLogin}
            >
              Login
            </Button>

            <Text
              fontSize="sm"
              color="blue.500"
              cursor="pointer"
              textAlign="center"
              _hover={{ textDecoration: "underline" }}
              onClick={() => setShowRegister && setShowRegister(true)}
            >
              Don’t have an account? Register
            </Text>
          </VStack>
        </CardBody>
      </Card>
    </Box>
  );
}

export default Login;
