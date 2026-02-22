import { Box, Input, Button, VStack, Heading } from "@chakra-ui/react";

function ProductForm({
  name,
  setName,
  category,
  setCategory,
  price,
  setPrice,
  stock,
  setStock,
  editingId,
  onSubmit,
  onCancelEdit,
}) {
  return (
    <Box mb={8}>
      <Heading size="md" mb={4}>
        {editingId ? "Edit Product" : "Add Product"}
      </Heading>

      <VStack spacing={3} align="stretch">
        <Input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <Input
          placeholder="Price"
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
        <Input
          placeholder="Stock"
          type="number"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
        />

        <Button colorScheme="blue" onClick={onSubmit}>
          {editingId ? "Update Product" : "Add Product"}
        </Button>
        {editingId && (
          <Button variant="outline" onClick={onCancelEdit}>
            Cancel
          </Button>
        )}
      </VStack>
    </Box>
  );
}

export default ProductForm;
