import React, { useState } from "react";
import axios from "axios";
import {
  Box,
  Heading,
  Input,
  Select,
  Button,
  VStack,
  useToast,
  Text,
  FormControl,
  FormLabel,
  Card,
  CardBody
} from "@chakra-ui/react";

function Register({ setShowRegister }) {
  const toast = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [setupKey, setSetupKey] = useState("");

  const handleRegister = async () => {
    try {
      await axios.post("http://localhost:5000/api/auth/register", {
        name,
        email,
        password,
        role,
        setupKey: role === "admin" ? setupKey : undefined,
      });

      toast({
        title: "Registered successfully!",
        status: "success",
        duration: 2000,
        isClosable: true
      });

      setShowRegister(false);
    } catch (err) {
      toast({
        title: "Registration failed",
        description: err.response?.data?.message || "Please try again",
        status: "error",
        duration: 2000,
        isClosable: true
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
            <Heading size="lg">Create Account</Heading>

            <FormControl>
              <FormLabel>Name</FormLabel>
              <Input
                placeholder="Enter your name"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </FormControl>

            <FormControl>
              <FormLabel>Email</FormLabel>
              <Input
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </FormControl>

            <FormControl>
              <FormLabel>Password</FormLabel>
              <Input
                type="password"
                placeholder="Create password"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </FormControl>

            <FormControl>
              <FormLabel>Account type</FormLabel>
              <Select value={role} onChange={e => setRole(e.target.value)}>
                <option value="customer">Customer</option>
                <option value="admin">Admin (first-time setup only)</option>
              </Select>
            </FormControl>

            {role === "admin" && (
              <FormControl>
                <FormLabel>Admin setup key</FormLabel>
                <Input
                  type="password"
                  placeholder="Enter ADMIN_SETUP_KEY"
                  value={setupKey}
                  onChange={e => setSetupKey(e.target.value)}
                />
              </FormControl>
            )}

            <Button
              colorScheme="blue"
              size="lg"
              width="full"
              onClick={handleRegister}
            >
              Register
            </Button>

            <Text
              fontSize="sm"
              color="blue.500"
              cursor="pointer"
              textAlign="center"
              _hover={{ textDecoration: "underline" }}
              onClick={() => setShowRegister(false)}
            >
              Already have an account? Login
            </Text>
          </VStack>
        </CardBody>
      </Card>
    </Box>
  );
}

export default Register;
