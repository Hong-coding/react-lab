package lab.cafe.memo;

import java.time.Instant;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.jspecify.annotations.Nullable;

@Mapper
interface MemoMapper {

    List<Memo> list();

    @Nullable Memo find(long id);

    /** 저장한 행을 바로 돌려받을 수 없는 DB도 있어, 번호만 받아 다시 읽습니다. */
    void insert(NewMemo memo);

    int patch(@Param("id") long id, @Param("patch") MemoPatch patch);

    int remove(long id);

    void trim(int keep);

    class NewMemo {
        private Long id;
        private final String text;
        private final Instant now;

        NewMemo(String text, Instant now) {
            this.text = text;
            this.now = now;
        }

        long id() {
            return id;
        }
    }
}
