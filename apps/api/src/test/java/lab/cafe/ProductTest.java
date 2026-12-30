package lab.cafe;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

@ApiTest
@DisplayName("상품")
class ProductTest {

    /** 1×1 픽셀 PNG */
    static final byte[] PNG = Base64.getDecoder().decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==");

    @Autowired
    Browsers browsers;

    @BeforeEach
    void reset() {
        browsers.resetData();
    }

    private static Map<String, Object> input(Object... changes) {
        Map<String, Object> input = new HashMap<>(Map.of(
                "name", "테스트 음료", "categoryId", 1, "price", 5000, "description", "", "soldOut", false));
        input.put("imageUrl", null);
        for (int i = 0; i < changes.length; i += 2) {
            input.put((String) changes[i], changes[i + 1]);
        }
        return input;
    }

    @Test
    @DisplayName("검색·분류·정렬·쪽 나누기가 함께 동작한다")
    void search() throws Exception {
        var body = browsers.guest()
                .get("/api/products?q=%EB%9D%BC%EB%96%BC&category=coffee&sort=price-asc&pageSize=2&page=2")
                .expect(200).body();
        assertThat(body.get("total").asInt()).isEqualTo(4);
        assertThat(body.get("totalPages").asInt()).isEqualTo(2);
        assertThat(body.get("items").valueStream().map(p -> p.get("price").asInt())).containsExactly(5300, 5600);
    }

    @Test
    @DisplayName("이상한 쿼리 값은 기본값으로 바꾸고, %와 따옴표는 글자로 다룬다")
    void oddQuery() throws Exception {
        var guest = browsers.guest();
        var odd = guest.get("/api/products?page=abc&sort=drop%20table&pageSize=9999").expect(200).body();
        assertThat(odd.get("page").asInt()).isEqualTo(1);
        assertThat(odd.get("pageSize").asInt()).isEqualTo(12);
        for (String q : new String[] {"%25", "_", "%5C", "'%20OR%201=1%20--"}) {
            assertThat(guest.get("/api/products?q=" + q).expect(200).body().get("total").asInt()).isZero();
        }
    }

    @Test
    @DisplayName("등록은 관리자만 할 수 있다")
    void onlyAdmin() throws Exception {
        browsers.guest().post("/api/products", input()).expect(401);
        browsers.loginAs("STAFF").post("/api/products", input()).expect(403);
        browsers.loginAs("ADMIN").post("/api/products", input()).expect(201);
    }

    @Test
    @DisplayName("잘못된 입력은 어느 칸인지 알려 준다")
    void invalidFields() throws Exception {
        var admin = browsers.loginAs("ADMIN");
        var body = admin.post("/api/products",
                input("name", " ", "price", -1, "imageUrl", "https://evil.test/a.png")).expect(400).body();
        assertThat(body.get("error").get("fields").propertyNames())
                .containsExactlyInAnyOrder("name", "price", "imageUrl");
        admin.post("/api/products", input("price", 10.5)).expect(400);
        var category = admin.post("/api/products", input("categoryId", 999)).expect(400).body();
        assertThat(category.get("error").get("fields").has("categoryId")).isTrue();
    }

    @Test
    @DisplayName("먼저 고친 사람이 있으면 409로 알린다")
    void conflict() throws Exception {
        var admin = browsers.loginAs("ADMIN");
        admin.put("/api/products/1", input("version", 1)).expect(200);
        admin.put("/api/products/1", input("version", 1)).expect(409);
        admin.put("/api/products/1", input()).expect(400);
    }

    @Test
    @DisplayName("삭제한 상품은 목록과 상세에서 사라진다")
    void remove() throws Exception {
        var admin = browsers.loginAs("ADMIN");
        admin.delete("/api/products/1").expect(204);
        admin.get("/api/products/1").expect(404);
        admin.delete("/api/products/1").expect(404);
        assertThat(admin.get("/api/products").body().get("total").asInt()).isEqualTo(35);
    }

    @Test
    @DisplayName("즐겨찾기는 사람마다 따로이고 여러 번 눌러도 결과가 같다")
    void like() throws Exception {
        var staff = browsers.loginAs("STAFF");
        staff.put("/api/products/1/like", "").expect(200);
        assertThat(staff.put("/api/products/1/like", "").expect(200).body().get("liked").asBoolean()).isTrue();
        assertThat(browsers.loginAs("ADMIN").get("/api/products/1").body().get("liked").asBoolean()).isFalse();
        assertThat(staff.delete("/api/products/1/like").expect(200).body().get("liked").asBoolean()).isFalse();
        browsers.guest().put("/api/products/1/like", "").expect(401);
    }

    @Test
    @DisplayName("이미지는 내용을 확인하고 새 이름으로 저장한다")
    void upload() throws Exception {
        var admin = browsers.loginAs("ADMIN");
        var saved = admin.send(MockMvcRequestBuilders.multipart("/api/uploads/images")
                .file(new MockMultipartFile("image", "../../evil.png", "image/png", PNG))).expect(201);
        String url = saved.body().get("url").asString();
        assertThat(url).matches("/api/uploads/[a-f0-9-]+\\.png");
        var image = browsers.guest().get(url).expect(200).response();
        assertThat(image.getContentAsByteArray()).isEqualTo(PNG);
        assertThat(image.getHeader("X-Content-Type-Options")).isEqualTo("nosniff");

        admin.send(MockMvcRequestBuilders.multipart("/api/uploads/images").file(new MockMultipartFile(
                "image", "a.png", "image/png", "<script>alert(1)</script>".getBytes()))).expect(400);
    }
}
