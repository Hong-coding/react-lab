package lab.cafe.memo;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/lab/memos")
class MemoController {

    private final MemoService memos;

    MemoController(MemoService memos) {
        this.memos = memos;
    }

    @GetMapping
    List<Memo> list() {
        return memos.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Memo create(@Valid @RequestBody MemoInput input) {
        return memos.create(input);
    }

    @PatchMapping("/{id}")
    Memo patch(@PathVariable long id, @Valid @RequestBody MemoPatch patch) {
        return memos.patch(id, patch);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@PathVariable long id) {
        memos.remove(id);
    }
}
