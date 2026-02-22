import { useState } from "react";
import axios from "axios";
import {
  Box,
  Heading,
  Input,
  Button,
  Select,
  VStack,
  HStack,
  Text,
  Card,
  CardBody,
  useToast,
} from "@chakra-ui/react";

function StaffManagement({ users = [], toggleStatus, refreshUsers, auth }) {
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("staff");
  const [editingStaffId, setEditingStaffId] = useState(null);

  const createTeamMember = async () => {
    try {
      await axios.post(
        role === "admin"
          ? "http://localhost:5000/api/users/admin"
          : "http://localhost:5000/api/users/staff",
        { name, email, password },
        { headers: { Authorization: `Bearer ${auth?.token || ""}` } },
      );

      setName("");
      setEmail("");
      setPassword("");
      setRole("staff");
      setEditingStaffId(null);
      refreshUsers();
    } catch (error) {
      toast({
        title: "Unable to create account",
        description: error.response?.data?.message || "Please try again.",
        status: "error",
        duration: 2200,
        isClosable: true,
      });
    }
  };

  const updateStaff = async () => {
    try {
      await axios.put(
        `http://localhost:5000/api/users/${editingStaffId}`,
        { name, email },
        { headers: { Authorization: `Bearer ${auth?.token || ""}` } },
      );
      setName("");
      setEmail("");
      setPassword("");
      setRole("staff");
      setEditingStaffId(null);
      refreshUsers();
    } catch (error) {
      toast({
        title: "Unable to update staff",
        description: error.response?.data?.message || "Please try again.",
        status: "error",
        duration: 2200,
        isClosable: true,
      });
    }
  };

  const onSave = () => {
    if (editingStaffId) {
      updateStaff();
      return;
    }
    createTeamMember();
  };

  return (
    <Box mt={12}>
      <Heading size="md" mb={4}>
        Manage Team Accounts
      </Heading>

      {/* CREATE/EDIT STAFF FORM */}
      <VStack spacing={3} align="stretch" mb={6}>
        <Input
          placeholder="Staff Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          placeholder="Staff Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {!editingStaffId && (
          <Select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
          </Select>
        )}
        {!editingStaffId && (
          <Input
            type="password"
            placeholder="Temporary Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        )}
        <Button colorScheme="blue" onClick={onSave}>
          {editingStaffId
            ? "Update Account"
            : role === "admin"
              ? "Create Admin"
              : "Create Staff"}
        </Button>
        {editingStaffId && (
          <Button
            variant="outline"
            onClick={() => {
              setEditingStaffId(null);
              setName("");
              setEmail("");
              setRole("staff");
            }}
          >
            Cancel Edit
          </Button>
        )}
      </VStack>

      {/* STAFF LIST */}
      {users
        .filter((user) => user.role === "staff" || user.role === "admin")
        .map((user) => (
          <Card key={user._id} mb={3}>
            <CardBody>
              <HStack justify="space-between">
                <Box>
                  <Text fontWeight="bold">{user.name}</Text>
                  <Text fontSize="sm">{user.email}</Text>
                  <Text fontSize="xs" color="gray.500" textTransform="uppercase">
                    {user.role}
                  </Text>
                </Box>

                <HStack>
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditingStaffId(user._id);
                      setName(user.name);
                      setEmail(user.email);
                      setRole(user.role);
                      setPassword("");
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    colorScheme={user.isActive ? "red" : "green"}
                    onClick={() => toggleStatus(user._id, user.isActive)}
                  >
                    {user.isActive ? "Disable" : "Enable"}
                  </Button>
                </HStack>
              </HStack>
            </CardBody>
          </Card>
        ))}
    </Box>
  );
}

export default StaffManagement;
