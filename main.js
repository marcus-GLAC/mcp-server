// Nhập các module cần thiết từ thư viện Model Context Protocol (MCP)
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod"; // Thư viện xác thực kiểu dữ liệu

// Khởi tạo một máy chủ MCP mới
const server = new McpServer({
  name: "marcus-tools",   // Tên của server
  version: "1.0.0"       // Phiên bản server
});



server.registerTool(
    "bodyIndex",
    {
      title: "Công cụ tính chỉ số cơ thể (BMI)",
      description: "Tính chỉ số BMI và đánh giá tình trạng cơ thể dựa trên chiều cao và cân nặng",
      inputSchema: {
        height: z.number().describe("Chiều cao (cm)"),
        weight: z.number().describe("Cân nặng (kg)")
      }
    },
    async ({ height, weight }) => {
      if (height <= 0 || weight <= 0) {
        return {
          content: [{
            type: "text",
            text: "❌ Dữ liệu không hợp lệ. Chiều cao và cân nặng phải lớn hơn 0."
          }]
        };
      }
  
      // Tính BMI = cân nặng (kg) / (chiều cao (m))^2
      const h = height / 100;
      const bmi = weight / (h * h);
  
      // Phân loại theo tiêu chuẩn WHO
      let status;
      if (bmi < 18.5) status = "Thiếu cân";
      else if (bmi < 23) status = "Bình thường";
      else if (bmi < 25) status = "Thừa cân";
      else if (bmi < 30) status = "Béo phì độ I";
      else status = "Béo phì độ II";
  
      const text =
        `⚖️ Kết quả tính toán:\n` +
        `- Chiều cao: ${height} cm\n` +
        `- Cân nặng: ${weight} kg\n` +
        `- 👉 BMI = ${bmi.toFixed(1)}\n` +
        `- 🔍 Phân loại: ${status}`;
  
      return { content: [{ type: "text", text }] };
    }
  );

// // Đăng ký một công cụ (tool) tên "add"
// server.registerTool("add", {
//     title: "Công cụ Cộng",                    // Tiêu đề công cụ
//     description: "Cộng hai số lại với nhau",  // Mô tả công dụng
//     inputSchema: {                            // Định nghĩa kiểu dữ liệu đầu vào
//       a: z.number(),                          // Số thứ nhất
//       b: z.number()                           // Số thứ hai
//     }
//   }, 
//   // Hàm xử lý khi công cụ được gọi
//   async ({ a, b }) => ({
//     content: [{ type: "text", text: String(a + b) }] // Kết quả trả về là tổng của a + b
//   }));
  
//   // Đăng ký một tài nguyên (resource) tên "greeting"
//   server.registerResource(
//     "greeting",                                // Tên tài nguyên
//     new ResourceTemplate("greeting://{name}", { list: undefined }), // Mẫu URI
//     {
//       title: "Tài nguyên Chào hỏi",            // Tiêu đề
//       description: "Trình tạo lời chào động"   // Mô tả
//     },
//     // Hàm xử lý khi tài nguyên được gọi
//     async (uri, { name }) => ({
//       contents: [{ uri: uri.href, text: `Xin chào, ${name}!` }] // Trả về lời chào cá nhân hóa
//     })
//   );

// Khởi tạo kênh truyền thông qua chuẩn I/O (dòng tiêu chuẩn)
const transport = new StdioServerTransport();

// Kết nối máy chủ với kênh truyền
await server.connect(transport);
