package lab.cafe.memo;

import java.time.Clock;
import java.util.List;
import lab.cafe.common.AppException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class MemoService {

    private static final int MAX_MEMOS = 30;

    private final MemoMapper memos;
    private final Clock clock;

    MemoService(MemoMapper memos, Clock clock) {
        this.memos = memos;
        this.clock = clock;
    }

    List<Memo> list() {
        return memos.list();
    }

    @Transactional
    Memo create(MemoInput input) {
        var created = new MemoMapper.NewMemo(input.text(), clock.instant());
        memos.insert(created);
        memos.trim(MAX_MEMOS);
        return get(created.id());
    }

    @Transactional
    Memo patch(long id, MemoPatch patch) {
        memos.patch(id, patch);
        return get(id);
    }

    void remove(long id) {
        if (memos.remove(id) == 0) {
            throw AppException.notFound("메모");
        }
    }

    private Memo get(long id) {
        Memo memo = memos.find(id);
        if (memo == null) {
            throw AppException.notFound("메모");
        }
        return memo;
    }
}
