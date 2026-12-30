package lab.cafe.common;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** 요청에서 아예 빼도 되는 값입니다. API 명세와 화면의 타입에 `?`로 나타납니다. */
@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.RECORD_COMPONENT)
public @interface CanOmit {
}
