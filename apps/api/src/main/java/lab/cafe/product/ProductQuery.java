package lab.cafe.product;

/** 정리를 마친 검색 조건입니다. 여기까지 온 값은 모두 범위 안에 있습니다. */
public record ProductQuery(String q, String category, ProductSort sort, boolean available, int page, int pageSize) {

    /** 사용자가 넣은 %와 _가 와일드카드로 쓰이지 않게 막습니다. */
    public String likePattern() {
        return "%" + q.toLowerCase().replaceAll("([\\\\%_])", "\\\\$1") + "%";
    }

    public int offset() {
        return (page - 1) * pageSize;
    }
}
